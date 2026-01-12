import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  applyToMission,
  getApplications,
  getMissionById,
  getMe,
  getMyApplications,
  createReview,
  acceptApplication,
  rejectApplication,
  closeMission,
  completeMission,
} from "../api";
import Alert from "../components/Alert";
import { addNotification } from "../notifications";

export default function MissionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mission, setMission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [appsMessage, setAppsMessage] = useState("");
  const [appsMessageType, setAppsMessageType] = useState("info");
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [myApplications, setMyApplications] = useState([]);
  const [payment, setPayment] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    appId: null,
    rating: "5",
    comment: "",
  });
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewMessageType, setReviewMessageType] = useState("info");
  const [closeLoading, setCloseLoading] = useState(false);
  const [completeLoading, setCompleteLoading] = useState(false);
  const [confirmReject, setConfirmReject] = useState(null);
  const [confirmClose, setConfirmClose] = useState(false);
  const [confirmComplete, setConfirmComplete] = useState(false);

  useEffect(() => {
    let active = true;

    setLoading(true);
    getMe()
      .then((data) => {
        if (active) setUser(data);
      })
      .catch(() => {});

    getMissionById(id)
      .then((data) => {
        if (active) {
          setMission(data);
          setLoading(false);
        }
      })
      .catch((error) => {
        if (active) {
          setMission(null);
          setMessageType("error");
          setMessage(
            error?.response?.data?.message || "Mission introuvable."
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!user || user.role !== "FREELANCE") return;
    let active = true;

    getMyApplications()
      .then((list) => {
        if (!active) return;
        setMyApplications(Array.isArray(list) ? list : []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user]);

  async function handleApply() {
    setMessage("");
    if (mission?.status !== "OPEN") {
      setMessageType("error");
      setMessage("Mission fermee aux candidatures.");
      return;
    }
    try {
      await applyToMission(id);
      setMessageType("success");
      setMessage("Candidature envoyee.");
      addNotification({ type: "info", message: "Candidature envoyee" });
      if (user?.role === "FREELANCE") {
        const list = await getMyApplications();
        setMyApplications(Array.isArray(list) ? list : []);
      }
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    }
  }

  async function handleLoadApplications() {
    setAppsMessage("");
    setAppsMessageType("info");
    setAppsLoading(true);
    try {
      const list = await getApplications(id);
      setApplications(Array.isArray(list) ? list : []);
    } catch (error) {
      setAppsMessageType("error");
      setAppsMessage(error.message);
    } finally {
      setAppsLoading(false);
    }
  }

  async function handleUpdate(appId, status) {
    setAppsMessage("");
    try {
      let updated;
      if (status === "ACCEPTED") {
        updated = await acceptApplication(appId);
      } else if (status === "REJECTED") {
        updated = await rejectApplication(appId);
      } else {
        return;
      }
      setApplications((prev) =>
        prev.map((app) => (app._id === updated._id ? updated : app))
      );
      setAppsMessageType("success");
      setAppsMessage("Candidature mise a jour.");
      if (status === "ACCEPTED") {
        addNotification({ type: "success", message: "Candidature acceptee" });
        try {
          const refreshed = await getMissionById(id);
          setMission(refreshed);
        } catch (error) {
          // keep existing state if refresh fails
        }
      }
      if (status === "REJECTED") {
        addNotification({ type: "info", message: "Candidature rejetee" });
      }
      await handleLoadApplications();
    } catch (error) {
      setAppsMessageType("error");
      setAppsMessage(error.message);
    }
  }

  async function handleReviewSubmit(e, app) {
    e.preventDefault();
    setReviewMessage("");
    setReviewMessageType("info");
    try {
      await createReview({
        missionId: mission._id,
        freelanceId: app.freelance?._id || app.freelance,
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment,
      });
      setReviewMessageType("success");
      setReviewMessage("Avis enregistre.");
      setReviewForm({ appId: null, rating: "5", comment: "" });
    } catch (error) {
      setReviewMessageType("error");
      setReviewMessage(error.message);
    }
  }

  const companyId = mission?.company?._id || mission?.company;
  const isCompanyOwner =
    user?.role === "COMPANY" &&
    companyId &&
    String(companyId) === String(user?.id);
  const myApplication = myApplications.find(
    (app) => String(app.mission?._id || app.mission) === String(id)
  );
  const acceptedApplication = applications.find(
    (app) => app.status === "ACCEPTED"
  );
  const statusLabel = mission?.status || "OPEN";
  const paymentStatus =
    (payment && payment.status) ||
    (statusLabel === "DONE"
      ? "PAID"
      : statusLabel === "CLOSED"
      ? "NOT_APPLICABLE"
      : "PENDING");
  const displayStatus = statusLabel;
  const canManageApplications = statusLabel === "OPEN";
  const formatDate = (value) => {
    if (!value) return "N/A";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "N/A";
    return date.toLocaleDateString("fr-FR");
  };

  useEffect(() => {
    if (!isCompanyOwner || !canManageApplications) return;
    let timer = null;

    const tick = () => {
      handleLoadApplications().catch(() => {});
      timer = setTimeout(tick, 10000);
    };

    tick();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isCompanyOwner, canManageApplications]);

  useEffect(() => {
    if (!isCompanyOwner || canManageApplications) return;
    if (applications.length === 0) {
      handleLoadApplications().catch(() => {});
    }
  }, [isCompanyOwner, canManageApplications, applications.length]);

  async function handleCloseMission() {
    setCloseLoading(true);
    setMessage("");
    try {
      const updated = await closeMission(id);
      if (updated?.mission) {
        setMission(updated.mission);
        setPayment(updated.payment || null);
      } else {
        setMission(updated);
      }
      setMessageType("success");
      setMessage("Mission fermee.");
      addNotification({ type: "success", message: "Mission fermee" });
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setCloseLoading(false);
    }
  }

  async function handleCompleteMission() {
    setCompleteLoading(true);
    setMessage("");
    try {
      const updated = await completeMission(id);
      if (updated?.mission) {
        setMission(updated.mission);
        setPayment(updated.payment || null);
      } else {
        setMission(updated);
      }
      setMessageType("success");
      setMessage("Mission terminee.");
      addNotification({ type: "success", message: "Mission terminee" });
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setCompleteLoading(false);
    }
  }

  return (
    <div>
      <div className="pageHeader">
        <h2 className="pageTitle">Detail mission</h2>
        <div className="inlineActions">
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>
            ← Retour
          </button>
          {user?.role === "COMPANY" ? (
            <Link className="btn btn-outline" to="/dashboard">
              Ouvrir le dashboard
            </Link>
          ) : null}
          {user?.role === "FREELANCE" ? (
            <Link className="btn btn-outline" to="/dashboard">
              Mes candidatures
            </Link>
          ) : null}
        </div>
      </div>

      {loading ? (
        <div className="card">
          <p className="muted">Chargement...</p>
        </div>
      ) : null}

      <Alert type={messageType}>{message}</Alert>

      {!loading && mission ? (
        <div className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">{mission.title}</h3>
            <span
              className={`statusBadge status-${displayStatus.toLowerCase()}`}
            >
              {displayStatus}
            </span>
          </div>
          <div className="meta">Budget: {mission.budget} EUR</div>
          <div className="meta">
            Mode:{" "}
            {mission.workMode === "ONSITE"
              ? `Presentiel${mission.location ? ` - ${mission.location}` : ""}`
              : "Distanciel"}
          </div>
          <div className="meta">
            Publiee le: {formatDate(mission.publishAt || mission.createdAt)}
          </div>
          <div className="meta">
            Entreprise:{" "}
            {mission.company?.companyName || mission.company?.username || "N/A"}
          </div>
          {companyId ? (
            <Link className="btn btn-outline" to={`/companies/${companyId}`}>
              Voir l'entreprise
            </Link>
          ) : null}
          {mission.description ? (
            <p className="cardBody">{mission.description}</p>
          ) : (
            <p className="cardBody muted">Aucune description disponible.</p>
          )}
          <div className="card" style={{ marginTop: 12 }}>
            <div className="cardHeader">
              <h4 className="cardTitle">Paiement</h4>
              <span
                className={`statusBadge status-${paymentStatus.toLowerCase()}`}
              >
                {paymentStatus}
              </span>
            </div>
            <div className="meta">
              Montant:{" "}
              {paymentStatus === "NOT_APPLICABLE"
                ? "0 EUR"
                : `${mission.budget} EUR`}{" "}
              —{" "}
              {paymentStatus === "PAID"
                ? "Paye (mock)"
                : paymentStatus === "NOT_APPLICABLE"
                ? "Aucun paiement effectue"
                : "En attente"}
            </div>
          </div>
          {isCompanyOwner ? (
            <div className="actions">
              {displayStatus === "OPEN" ? (
                <button
                  className="btn btn-outline"
                  onClick={() => {
                    handleLoadApplications();
                    setConfirmClose(true);
                  }}
                  disabled={closeLoading}
                >
                  {closeLoading ? "Fermeture..." : "Fermer la mission"}
                </button>
              ) : null}
              {displayStatus === "IN_PROGRESS" ? (
                <button
                  className="btn"
                  onClick={() => {
                    handleLoadApplications();
                    setConfirmComplete(true);
                  }}
                  disabled={completeLoading}
                >
                  {completeLoading ? "Finalisation..." : "Terminer la mission"}
                </button>
              ) : null}
            </div>
          ) : null}
          {user?.role === "FREELANCE" ? (
            <div className="actions">
              <button
                onClick={handleApply}
                disabled={Boolean(myApplication) || displayStatus !== "OPEN"}
              >
                {displayStatus !== "OPEN"
                  ? "Mission fermee"
                  : myApplication
                  ? "Deja candidate"
                  : "Candidater"}
              </button>
            </div>
          ) : null}
          {user?.role === "FREELANCE" && myApplication ? (
            <p className="meta">
              Statut de votre candidature: {myApplication.status}
            </p>
          ) : null}
        </div>
      ) : null}

      {isCompanyOwner ? (
        <div className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">Candidatures</h3>
            {canManageApplications ? (
              <button className="btn btn-outline" onClick={handleLoadApplications}>
                {appsLoading ? "..." : "Charger"}
              </button>
            ) : null}
          </div>
          <Alert type={appsMessageType}>{appsMessage}</Alert>
          <Alert type={reviewMessageType}>{reviewMessage}</Alert>
          {!appsLoading && applications.length === 0 ? (
            <p className="muted">Aucune candidature.</p>
          ) : null}
          {applications.map((app) => (
            <div key={app._id} className="card">
              <div className="cardHeader">
                <div>
                  <div className="cardTitle">
                    {app.freelance?.firstName ||
                    app.freelance?.username ||
                    app.freelance?.lastName
                      ? `${app.freelance?.firstName || ""} ${
                          app.freelance?.lastName || ""
                        }`.trim() || app.freelance?.username
                      : "Candidat"}
                  </div>
                  <div className="meta">{app.freelance?.headline || ""}</div>
                  <div className="meta">Status: {app.status}</div>
                  {app.freelance?._id ? (
                    <Link
                      className="btn btn-outline"
                      to={`/freelances/${app.freelance._id}`}
                    >
                      Voir le profil
                    </Link>
                  ) : null}
                </div>
                <div className="actions">
                  <span
                    className={`statusBadge status-${(app.status || "PENDING").toLowerCase()}`}
                  >
                    {app.status}
                  </span>
                  {canManageApplications && app.status === "PENDING" ? (
                    <>
                      <button
                        onClick={() => handleUpdate(app._id, "ACCEPTED")}
                      >
                        Accepter
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => setConfirmReject(app._id)}
                      >
                        Refuser
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
              {app.status === "ACCEPTED" ? (
                <div className="cardBody">
                  {reviewForm.appId === app._id ? (
                    <form
                      onSubmit={(e) => handleReviewSubmit(e, app)}
                      className="formStack"
                    >
                      <div className="formRow">
                        <select
                          value={reviewForm.rating}
                          onChange={(e) =>
                            setReviewForm((prev) => ({
                              ...prev,
                              rating: e.target.value,
                            }))
                          }
                        >
                          <option value="5">5</option>
                          <option value="4">4</option>
                          <option value="3">3</option>
                          <option value="2">2</option>
                          <option value="1">1</option>
                        </select>
                        <input
                          placeholder="Commentaire"
                          value={reviewForm.comment}
                          onChange={(e) =>
                            setReviewForm((prev) => ({
                              ...prev,
                              comment: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="actions">
                        <button type="submit">Envoyer l'avis</button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick={() =>
                            setReviewForm({ appId: null, rating: "5", comment: "" })
                          }
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      className="btn btn-outline"
                      onClick={() =>
                        setReviewForm({ appId: app._id, rating: "5", comment: "" })
                      }
                    >
                      Laisser un avis
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {confirmReject ? (
        <div className="modalOverlay">
          <div className="modalCard">
            <h4>Rejeter cette candidature ?</h4>
            <p className="muted">
              Cette action est definitive. Confirmez-vous le rejet ?
            </p>
            <div className="actions">
              <button className="btn btn-outline" onClick={() => setConfirmReject(null)}>
                Annuler
              </button>
              <button
                onClick={() => {
                  handleUpdate(confirmReject, "REJECTED");
                  setConfirmReject(null);
                }}
              >
                Confirmer le rejet
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {confirmClose ? (
        <div className="modalOverlay">
          <div className="modalCard">
            <h4>Fermer la mission ?</h4>
            <p className="muted">
              La mission ne pourra plus recevoir de candidatures.{" "}
              {acceptedApplication
                ? `Cette action declenchera le paiement de ${mission.budget} EUR au freelance selectionne.`
                : "Aucun paiement ne sera effectue (aucun freelance selectionne)."}
            </p>
            <div className="actions">
              <button className="btn btn-outline" onClick={() => setConfirmClose(false)}>
                Annuler
              </button>
              <button
                onClick={() => {
                  handleCloseMission();
                  setConfirmClose(false);
                }}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {confirmComplete ? (
        <div className="modalOverlay">
          <div className="modalCard">
            <h4>Terminer la mission ?</h4>
            <p className="muted">
              Le statut passera a DONE.{" "}
              {acceptedApplication
                ? `Cette action declenchera le paiement de ${mission.budget} EUR au freelance selectionne.`
                : "Aucun paiement ne sera effectue (aucun freelance selectionne)."}
            </p>
            <div className="actions">
              <button className="btn btn-outline" onClick={() => setConfirmComplete(false)}>
                Annuler
              </button>
              <button
                onClick={() => {
                  handleCompleteMission();
                  setConfirmComplete(false);
                }}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
