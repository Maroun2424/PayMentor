import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  applyToMission,
  getApplications,
  getMissionById,
  getMe,
  getMyApplications,
  createReview,
  updateApplication,
} from "../api";
import Alert from "../components/Alert";

export default function MissionDetail() {
  const { id } = useParams();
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
  const [reviewForm, setReviewForm] = useState({
    appId: null,
    rating: "5",
    comment: "",
  });
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewMessageType, setReviewMessageType] = useState("info");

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
    try {
      await applyToMission(id);
      setMessageType("success");
      setMessage("Candidature envoyee.");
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
      const updated = await updateApplication(appId, status);
      setApplications((prev) =>
        prev.map((app) => (app._id === updated._id ? updated : app))
      );
      setAppsMessageType("success");
      setAppsMessage("Candidature mise a jour.");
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

  return (
    <div>
      <div className="pageHeader">
        <h2 className="pageTitle">Detail mission</h2>
        <div className="inlineActions">
          <Link className="btn btn-outline" to="/missions">
            Retour
          </Link>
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
              className={`statusBadge status-${(mission.status || "OPEN").toLowerCase()}`}
            >
              {mission.status}
            </span>
          </div>
          <div className="meta">Budget: {mission.budget} EUR</div>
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
          {user?.role === "FREELANCE" ? (
            <div className="actions">
              <button onClick={handleApply} disabled={Boolean(myApplication)}>
                {myApplication ? "Deja candidate" : "Candidater"}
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
            <button className="btn btn-outline" onClick={handleLoadApplications}>
              {appsLoading ? "..." : "Charger"}
            </button>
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
                  <button onClick={() => handleUpdate(app._id, "ACCEPTED")}>
                    Accepter
                  </button>
                  <button onClick={() => handleUpdate(app._id, "REJECTED")}>
                    Refuser
                  </button>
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
    </div>
  );
}
