import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  createMission,
  getApplications,
  getMe,
  getMyApplications,
  closeMission,
  completeMission,
} from "../api";
import api from "../api";
import Alert from "../components/Alert";
import { addNotification, getNotifications, clearNotifications } from "../notifications";

export default function MyDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [missions, setMissions] = useState([]);
  const [applications, setApplications] = useState([]);
  const statusRef = useRef({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [form, setForm] = useState({
    title: "",
    description: "",
    budget: "",
    workMode: "REMOTE",
    location: "",
    publishAt: "",
  });
  const [notifications, setNotifications] = useState(getNotifications());
  const [counts, setCounts] = useState({});
  const [countsLoading, setCountsLoading] = useState({});
  const [closeLoading, setCloseLoading] = useState({});
  const [deleteLoading, setDeleteLoading] = useState({});
  const [completeLoading, setCompleteLoading] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);
  const formatDate = (value) => {
    if (!value) return "N/A";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "N/A";
    return date.toLocaleDateString("fr-FR");
  };

  useEffect(() => {
    clearNotifications();
    setNotifications([]);
  }, [user]);

  useEffect(() => {
    let active = true;
    getMe()
      .then((data) => {
        if (active) setUser(data);
      })
      .catch((error) => {
        if (!active) return;
        setMessageType("error");
        setMessage(error?.message || "Impossible de charger le dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    if (user.role === "COMPANY") {
      api
        .get("/missions")
        .then((res) => {
          const list = Array.isArray(res.data) ? res.data : [];
          const mine = list.filter(
            (m) => String(m.company?._id || m.company) === String(user.id)
          );
          const sorted = [...mine].sort((a, b) => {
            const aTime = new Date(a.createdAt || 0).getTime();
            const bTime = new Date(b.createdAt || 0).getTime();
            return bTime - aTime;
          });
          setMissions(sorted);
        })
        .catch(() => {});
    }
    if (user.role === "FREELANCE") {
      let active = true;
      const load = () =>
        getMyApplications()
          .then((list) => {
            if (!active) return;
            const items = Array.isArray(list) ? list : [];
            setApplications(items);
            const nextMap = {};
            items.forEach((app) => {
              nextMap[app._id] = app.status;
              if (
                app.status === "ACCEPTED" &&
                statusRef.current[app._id] !== "ACCEPTED"
              ) {
                const entry = addNotification({
                  type: "success",
                  message: "Candidature acceptee",
                });
                setNotifications((prev) =>
                  [entry, ...prev].slice(0, 6).filter((n, idx, arr) => {
                    return (
                      arr.findIndex(
                        (m) => m.message === n.message && m.type === n.type
                      ) === idx
                    );
                  })
                );
              }
            });
            statusRef.current = nextMap;
          })
          .catch((error) => {
            if (!active) return;
            setMessageType("error");
            setMessage(error.message);
          });
      load();
      const timer = setInterval(load, 10000);
      return () => {
        active = false;
        clearInterval(timer);
      };
    }
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== "FREELANCE") return;
    let active = true;
    const refresh = () =>
      getMe()
        .then((data) => {
          if (active) setUser(data);
        })
        .catch(() => {});
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user?.role]);

  async function handleCreate(e) {
    e.preventDefault();
    setMessage("");
    setMessageType("info");
    try {
      const payload = {
        ...form,
        publishAt: form.publishAt || undefined,
      };
      const created = await createMission(payload);
      setMissions((prev) => {
        const next = [created, ...prev];
        return next.sort((a, b) => {
          const aTime = new Date(a.createdAt || 0).getTime();
          const bTime = new Date(b.createdAt || 0).getTime();
          return bTime - aTime;
        });
      });
      setForm({
        title: "",
        description: "",
        budget: "",
        workMode: "REMOTE",
        location: "",
        publishAt: "",
      });
      setMessageType("success");
      setMessage("Mission publiee.");
      const entry = addNotification({ type: "info", message: "Mission publiee" });
      setNotifications((prev) =>
        [entry, ...prev].slice(0, 6).filter((n, idx, arr) => {
          return (
            arr.findIndex(
              (m) => m.message === n.message && m.type === n.type
            ) === idx
          );
        })
      );
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    }
  }

  async function loadApplicationsCount(missionId) {
    setCountsLoading((prev) => ({ ...prev, [missionId]: true }));
    try {
      const list = await getApplications(missionId);
      setCounts((prev) => ({
        ...prev,
        [missionId]: Array.isArray(list) ? list.length : 0,
      }));
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setCountsLoading((prev) => ({ ...prev, [missionId]: false }));
    }
  }

  async function handleCloseMission(missionId) {
    setCloseLoading((prev) => ({ ...prev, [missionId]: true }));
    try {
      const res = await closeMission(missionId);
      const updated = res?.mission || res;
      const payment = res?.payment || null;
      setMissions((prev) =>
        prev.map((m) =>
          m._id === missionId ? { ...updated, payment } : m
        )
      );
      setMessageType("success");
      setMessage("Mission fermee.");
      const entry = addNotification({ type: "info", message: "Mission fermee" });
      setNotifications((prev) =>
        [entry, ...prev].slice(0, 6).filter((n, idx, arr) => {
          return (
            arr.findIndex(
              (m) => m.message === n.message && m.type === n.type
            ) === idx
          );
        })
      );
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setCloseLoading((prev) => ({ ...prev, [missionId]: false }));
    }
  }

  async function handleCompleteMission(missionId) {
    setCompleteLoading((prev) => ({ ...prev, [missionId]: true }));
    try {
      const res = await completeMission(missionId);
      const updatedMission = res?.mission || res;
      const payment = res?.payment || null;
      setMissions((prev) =>
        prev.map((m) =>
          m._id === missionId ? { ...updatedMission, payment } : m
        )
      );
      setMessageType("success");
      setMessage("Mission terminee.");
      const entry = addNotification({ type: "success", message: "Mission terminee" });
      setNotifications((prev) =>
        [entry, ...prev].slice(0, 6).filter((n, idx, arr) => {
          return (
            arr.findIndex(
              (m) => m.message === n.message && m.type === n.type
            ) === idx
          );
        })
      );
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setCompleteLoading((prev) => ({ ...prev, [missionId]: false }));
    }
  }

  async function handleDeleteMission(missionId) {
    setDeleteLoading((prev) => ({ ...prev, [missionId]: true }));
    try {
      await api.delete(`/missions/${missionId}`);
      setMissions((prev) => prev.filter((m) => m._id !== missionId));
      setMessageType("success");
      setMessage("Mission supprimee.");
      const entry = addNotification({ type: "info", message: "Mission supprimee" });
      setNotifications((prev) =>
        [entry, ...prev].slice(0, 6).filter((n, idx, arr) => {
          return (
            arr.findIndex(
              (m) => m.message === n.message && m.type === n.type
            ) === idx
          );
        })
      );
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setDeleteLoading((prev) => ({ ...prev, [missionId]: false }));
    }
  }

  if (!user) {
    return (
      <div className="card">
        <p className="muted">
          {loading ? "Chargement..." : "Impossible de charger le dashboard."}
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="pageHeader">
        <h2 className="pageTitle">Mon dashboard</h2>
      </div>

      {notifications.length > 0 ? (
        <div style={{ marginBottom: 12 }}>
          {notifications.map((note) => (
            <Alert key={note.id} type="info">
              {note.message}
            </Alert>
          ))}
        </div>
      ) : null}

      {user.role === "FREELANCE" ? (
        <div className="card">
          <div className="pageHeader">
            <h3 className="cardTitle">Mon solde</h3>
            <span className="meta">Gains cumules via la plateforme</span>
          </div>
          <div className="cardTitle">{user.balance ?? 0} EUR</div>
        </div>
      ) : null}

      <Alert type={messageType}>{message}</Alert>

      {user.role === "COMPANY" ? (
        <div>
          <div className="card">
            <h3 className="cardTitle">Poster une mission</h3>
            <form onSubmit={handleCreate}>
              <div className="formRow">
                <input
                  placeholder="Titre"
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                />
                <input
                  placeholder="Description"
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                />
                <input
                  type="number"
                  placeholder="Budget"
                  value={form.budget}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, budget: e.target.value }))
                  }
                />
                <select
                  value={form.workMode}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, workMode: e.target.value }))
                  }
                >
                  <option value="REMOTE">Distanciel</option>
                  <option value="ONSITE">Presentiel</option>
                </select>
                {form.workMode === "ONSITE" ? (
                  <input
                    placeholder="Lieu (ex: Paris)"
                    value={form.location}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, location: e.target.value }))
                    }
                  />
                ) : null}
                <input
                  type="date"
                  value={form.publishAt}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, publishAt: e.target.value }))
                  }
                />
                <button>Publier</button>
              </div>
            </form>
          </div>

          <div className="card">
            <h3 className="cardTitle">Mes missions</h3>
            {missions.length === 0 ? (
              <p className="muted">Aucune mission publiee.</p>
            ) : null}
            {missions.map((m) => {
              const statusLabel = m.status || "OPEN";
              const paymentStatus =
                m.payment?.status ||
                (statusLabel === "DONE"
                  ? "PAID"
                  : statusLabel === "CLOSED"
                  ? "NOT_APPLICABLE"
                  : "PENDING");
              const canViewApplications =
                statusLabel === "OPEN" || statusLabel === "IN_PROGRESS";
              const canLoadCount = statusLabel === "OPEN";
              return (
                <div key={m._id} className="card">
                  <div className="cardHeader">
                    <h4 className="cardTitle">{m.title}</h4>
                    <span
                      className={`statusBadge status-${statusLabel.toLowerCase()}`}
                    >
                      {statusLabel}
                    </span>
                    {canViewApplications ? (
                      <Link className="btn btn-outline" to={`/missions/${m._id}`}>
                        Voir candidatures
                      </Link>
                    ) : null}
                  </div>
                <div className="meta">Budget: {m.budget} EUR</div>
                <div className="meta">
                  Mode:{" "}
                  {m.workMode === "ONSITE"
                    ? `Presentiel${m.location ? ` - ${m.location}` : ""}`
                    : "Distanciel"}
                </div>
                <div className="meta">
                  Publiee le: {formatDate(m.publishAt || m.createdAt)}
                </div>
                <div className="meta">
                  Paiement:{" "}
                  {paymentStatus === "PAID"
                    ? `Paye (mock) - ${m.budget} EUR`
                    : paymentStatus === "NOT_APPLICABLE"
                    ? "Aucun paiement effectue"
                    : "En attente"}
                </div>
                <div className="meta">
                  Candidatures: {counts[m._id] ?? "-"}
                </div>
                <div className="actions">
                  {canLoadCount ? (
                    <button
                      className="btn btn-outline"
                      onClick={() => loadApplicationsCount(m._id)}
                      disabled={countsLoading[m._id]}
                    >
                      {countsLoading[m._id] ? "..." : "Charger le compteur"}
                    </button>
                  ) : null}
                  {statusLabel === "OPEN" ? (
                    <button
                      className="btn"
                      onClick={() => handleCloseMission(m._id)}
                      disabled={closeLoading[m._id]}
                    >
                      {closeLoading[m._id] ? "Fermeture..." : "Fermer la mission"}
                    </button>
                  ) : null}
                  {statusLabel === "IN_PROGRESS" ? (
                    <button
                      className="btn"
                      onClick={() => handleCompleteMission(m._id)}
                      disabled={completeLoading[m._id]}
                    >
                      {completeLoading[m._id] ? "Finalisation..." : "Terminer"}
                    </button>
                  ) : null}
                  <button
                    className="btn btn-outline"
                    onClick={() => setConfirmDelete(m._id)}
                    disabled={deleteLoading[m._id]}
                  >
                    {deleteLoading[m._id] ? "Suppression..." : "Supprimer"}
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {user.role === "FREELANCE" ? (
        <div className="card">
          <h3 className="cardTitle">Mes candidatures</h3>
          <div className="actions">
            <Link className="btn btn-outline" to="/profile">
              Mon profil
            </Link>
          </div>
          {applications.length === 0 ? (
            <p className="muted">Aucune candidature pour le moment.</p>
          ) : null}
          {applications.map((app) => (
            <div key={app._id} className="card">
              <div className="cardHeader">
                <div>
                  <div className="cardTitle">
                    {app.mission?.title || "Mission"}
                  </div>
                  <div className="meta">
                    Publiee le:{" "}
                    {formatDate(app.mission?.publishAt || app.mission?.createdAt)}
                  </div>
                  <div className="meta">
                    Mission:{" "}
                    <span
                      className={`statusBadge status-${(app.mission?.status || "OPEN").toLowerCase()}`}
                    >
                      {app.mission?.status || "OPEN"}
                    </span>
                  </div>
                  <div className="meta">
                    Candidature:{" "}
                    <span
                      className={`statusBadge status-${(app.status || "PENDING").toLowerCase()}`}
                    >
                      {app.status}
                    </span>
                  </div>
                </div>
                {app.mission?._id ? (
                  <Link className="btn btn-outline" to={`/missions/${app.mission._id}`}>
                    Voir mission
                  </Link>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {confirmDelete ? (
        <div className="modalOverlay">
          <div className="modalCard">
            <h4>Supprimer la mission ?</h4>
            <p className="muted">
              Cette action est definitive et supprimera aussi les candidatures liees.
              Confirmez-vous ?
            </p>
            <div className="actions">
              <button className="btn btn-outline" onClick={() => setConfirmDelete(null)}>
                Annuler
              </button>
              <button
                onClick={() => {
                  handleDeleteMission(confirmDelete);
                  setConfirmDelete(null);
                }}
              >
                Confirmer la suppression
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
