import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { createMission, getApplications, getMe, getMyApplications } from "../api";
import api from "../api";
import Alert from "../components/Alert";
import { SOCKET_URL } from "../config";

export default function MyDashboard() {
  const [user, setUser] = useState(null);
  const [missions, setMissions] = useState([]);
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [form, setForm] = useState({
    title: "",
    description: "",
    budget: "",
  });
  const [notifications, setNotifications] = useState([]);
  const [socketInfo, setSocketInfo] = useState("");
  const socketRef = useRef(null);
  const [counts, setCounts] = useState({});
  const [countsLoading, setCountsLoading] = useState({});

  useEffect(() => {
    let active = true;
    getMe()
      .then((data) => {
        if (active) setUser(data);
      })
      .catch(() => {});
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
          setMissions(mine);
        })
        .catch(() => {});
    }
    if (user.role === "FREELANCE") {
      getMyApplications()
        .then((list) => {
          setApplications(Array.isArray(list) ? list : []);
        })
        .catch((error) => {
          setMessageType("error");
          setMessage(error.message);
        });
    }
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== "COMPANY") return;

    let active = true;

    async function initSocket() {
      try {
        const moduleName = "socket.io-client";
        const { io } = await import(/* @vite-ignore */ moduleName);
        if (!active) return;
        const socket = io(SOCKET_URL, { path: "/socket.io" });
        socketRef.current = socket;

        socket.on("connect_error", () => {
          setSocketInfo("Notifications temps reel indisponibles.");
        });

        socket.emit("company:join", user.id);

        socket.on("application:new", (payload) => {
          const id = `${Date.now()}-${Math.random()}`;
          setNotifications((prev) => [
            {
              id,
              message: `Nouvelle candidature pour "${payload.missionTitle}"`,
            },
            ...prev,
          ]);
          setTimeout(() => {
            setNotifications((prev) => prev.filter((note) => note.id !== id));
          }, 6000);
        });
      } catch (error) {
        if (active) {
          setSocketInfo("Notifications temps reel indisponibles.");
        }
      }
    }

    initSocket();

    return () => {
      active = false;
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  async function handleCreate(e) {
    e.preventDefault();
    setMessage("");
    setMessageType("info");
    try {
      const created = await createMission(form);
      setMissions((prev) => [created, ...prev]);
      setForm({ title: "", description: "", budget: "" });
      setMessageType("success");
      setMessage("Mission publiee.");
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

  if (!user) {
    return (
      <div className="card">
        <p className="muted">Chargement...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="pageHeader">
        <h2 className="pageTitle">Mon dashboard</h2>
      </div>

      {socketInfo ? <Alert type="info">{socketInfo}</Alert> : null}

      {notifications.length > 0 ? (
        <div style={{ marginBottom: 12 }}>
          {notifications.map((note) => (
            <Alert key={note.id} type="info">
              {note.message}
            </Alert>
          ))}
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
                <button>Publier</button>
              </div>
            </form>
          </div>

          <div className="card">
            <h3 className="cardTitle">Mes missions</h3>
            {missions.length === 0 ? (
              <p className="muted">Aucune mission publiee.</p>
            ) : null}
            {missions.map((m) => (
              <div key={m._id} className="card">
                <div className="cardHeader">
                  <h4 className="cardTitle">{m.title}</h4>
                  <Link className="btn btn-outline" to={`/missions/${m._id}`}>
                    Voir candidatures
                  </Link>
                </div>
                <div className="meta">Budget: {m.budget} EUR</div>
                <div className="meta">
                  Candidatures: {counts[m._id] ?? "-"}
                </div>
                <div className="actions">
                  <button
                    className="btn btn-outline"
                    onClick={() => loadApplicationsCount(m._id)}
                    disabled={countsLoading[m._id]}
                  >
                    {countsLoading[m._id] ? "..." : "Charger le compteur"}
                  </button>
                </div>
              </div>
            ))}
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
            <Link className="btn btn-outline" to="/settings/account">
              Parametres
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
                  <div className="meta">Status: {app.status}</div>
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
    </div>
  );
}


