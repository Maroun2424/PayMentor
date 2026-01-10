import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  acceptApplication,
  applyToMission,
  getApplications,
  getMissionById,
} from "../api";
import { useAuth } from "../auth/AuthContext";
import Notice from "../components/Notice";

export default function MissionDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [mission, setMission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [appsLoading, setAppsLoading] = useState(false);
  const [applications, setApplications] = useState([]);
  const [notice, setNotice] = useState(null);
  const [fallback, setFallback] = useState(false);

  async function loadMission() {
    setLoading(true);
    try {
      const res = await getMissionById(id);
      setMission(res.mission);
      setFallback(Boolean(res.fallback));
    } catch (error) {
      setNotice({ type: "error", message: error.message });
      setMission(null);
    } finally {
      setLoading(false);
    }
  }

  async function loadApplications() {
    setAppsLoading(true);
    try {
      const list = await getApplications(id);
      setApplications(Array.isArray(list) ? list : []);
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    } finally {
      setAppsLoading(false);
    }
  }

  async function handleApply() {
    setNotice(null);
    if (!token) {
      setNotice({ type: "error", message: "Connectez-vous pour postuler." });
      return;
    }
    if (user?.role !== "FREELANCE") {
      setNotice({
        type: "error",
        message: "Seuls les freelances peuvent postuler.",
      });
      return;
    }
    try {
      await applyToMission(id);
      setNotice({ type: "success", message: "Candidature envoyee." });
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    }
  }

  async function handleAccept(appId) {
    setNotice(null);
    try {
      await acceptApplication(appId);
      await loadApplications();
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    }
  }

  useEffect(() => {
    loadMission();
  }, [id]);

  return (
    <div>
      <div className="pageHeader">
        <h2 className="pageTitle">Detail mission</h2>
        <div className="inlineActions">
          {fallback ? <span className="badge">Mode fallback</span> : null}
          <Link className="btn btn-outline" to="/missions">
            Retour
          </Link>
        </div>
      </div>

      <Notice type={notice?.type}>{notice?.message}</Notice>

      {loading ? (
        <div className="card">
          <p className="muted">Chargement...</p>
        </div>
      ) : null}

      {!loading && !mission ? (
        <div className="card">
          <p className="muted">Mission introuvable.</p>
        </div>
      ) : null}

      {!loading && mission ? (
        <div className="card">
          <h3 className="cardTitle">{mission.title}</h3>
          <div className="meta">Budget: {mission.budget} EUR</div>
          <div className="meta">Status: {mission.status}</div>
          {mission.description ? (
            <p className="cardBody">{mission.description}</p>
          ) : (
            <p className="cardBody muted">Aucune description disponible.</p>
          )}
          {user?.role === "FREELANCE" ? (
            <div className="actions">
              <button onClick={handleApply}>Postuler</button>
            </div>
          ) : null}
        </div>
      ) : null}

      {user?.role === "COMPANY" ? (
        <div className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">Candidatures</h3>
            <button className="btn btn-outline" onClick={loadApplications}>
              {appsLoading ? "..." : "Charger"}
            </button>
          </div>
          {applications.length === 0 ? (
            <p className="muted">Aucune candidature.</p>
          ) : (
            applications.map((app) => (
              <div key={app._id} className="applicationRow">
                <div>
                  <div className="cardTitle">
                    {app.username || "Candidat"}
                  </div>
                  <div className="meta">Status: {app.status}</div>
                </div>
                {app.status === "PENDING" ? (
                  <button onClick={() => handleAccept(app._id)}>Accepter</button>
                ) : null}
              </div>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
