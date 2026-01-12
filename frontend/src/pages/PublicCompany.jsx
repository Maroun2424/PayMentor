import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getCompanyPublic } from "../api";
import Alert from "../components/Alert";

export default function PublicCompany() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [missions, setMissions] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([getCompanyPublic(id), api.get("/missions")])
      .then(([companyData, missionsRes]) => {
        if (!active) return;
        setCompany(companyData);
        const list = Array.isArray(missionsRes.data) ? missionsRes.data : [];
        const mine = list.filter(
          (mission) => String(mission.company?._id || mission.company) === String(id)
        );
        setMissions(mine);
      })
      .catch((error) => {
        if (!active) return;
        setMessage(error.message || "Entreprise indisponible.");
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="card">
      <div className="pageHeader">
        <h2 className="pageTitle">Entreprise</h2>
        <div className="inlineActions">
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>
            ← Retour
          </button>
          <Link className="btn btn-outline" to="/missions">
            Missions
          </Link>
        </div>
      </div>
      {loading ? <p className="muted">Chargement...</p> : null}
      <Alert type="error">{message}</Alert>
      {!loading && company ? (
        <div className="profileGrid">
          <div className="infoCard">
            <div className="cardTitle">{company.companyName || "Entreprise"}</div>
            <p className="cardBody">{company.companyDescription || "N/A"}</p>
            <div className="linkList">
              {company.websiteUrl ? (
                <a href={company.websiteUrl} target="_blank" rel="noreferrer">
                  Site web
                </a>
              ) : null}
              {company.linkedinUrl ? (
                <a href={company.linkedinUrl} target="_blank" rel="noreferrer">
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
