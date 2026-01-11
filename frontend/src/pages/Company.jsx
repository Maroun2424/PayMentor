import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getMe } from "../api";
import Alert from "../components/Alert";

export default function Company() {
  const [user, setUser] = useState(null);
  const [missions, setMissions] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    getMe()
      .then((data) => {
        if (!active) return null;
        if (data.role !== "COMPANY") {
          navigate("/profile", { replace: true });
          return null;
        }
        setUser(data);
        return Promise.all([data, api.get("/missions")]);
      })
      .then((result) => {
        if (!active || !result) return;
        const [data, res] = result;
        const list = Array.isArray(res.data) ? res.data : [];
        const mine = list.filter(
          (mission) => String(mission.company?._id || mission.company) === String(data.id)
        );
        setMissions(mine);
      })
      .catch((error) => {
        if (!active) return;
        setMessage(
          error?.response?.data?.message ||
            "Impossible de charger l'entreprise."
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <div className="card">
      <div className="pageHeader">
        <h2 className="pageTitle">Mon entreprise</h2>
        <Link className="btn btn-outline" to="/settings/profile">
          Modifier
        </Link>
      </div>
      {loading ? <p className="muted">Chargement...</p> : null}
      <Alert type="error">{message}</Alert>
      {!loading && user ? (
        <div className="profileGrid">
          <div className="infoCard">
            <div className="meta">Entreprise</div>
            <div className="cardTitle">{user.companyName || "N/A"}</div>
            <div className="meta">Description</div>
            <p className="cardBody">{user.companyDescription || "N/A"}</p>
            <div className="linkList">
              {user.websiteUrl ? (
                <a href={user.websiteUrl} target="_blank" rel="noreferrer">
                  Site web
                </a>
              ) : null}
              {user.linkedinUrl ? (
                <a href={user.linkedinUrl} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              ) : null}
            </div>
          </div>
          <div className="infoCard">
            <div className="meta">Missions publiees</div>
            {missions.length === 0 ? (
              <p className="muted">Aucune mission publiee.</p>
            ) : (
              missions.map((mission) => (
                <div key={mission._id} className="listRow">
                  <div>
                    <div className="cardTitle">{mission.title}</div>
                    <div className="meta">Budget: {mission.budget} EUR</div>
                  </div>
                  <Link className="btn btn-outline" to={`/missions/${mission._id}`}>
                    Voir
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
