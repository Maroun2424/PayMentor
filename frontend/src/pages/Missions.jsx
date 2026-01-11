import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMe, getMissions, getRates } from "../api";
import Alert from "../components/Alert";

export default function Missions() {
  const [missions, setMissions] = useState([]);
  const [rates, setRates] = useState(null);
  const [ratesLoading, setRatesLoading] = useState(true);
  const [ratesError, setRatesError] = useState("");
  const [user, setUser] = useState(null);
  const baseAmount = 1000;

  useEffect(() => {
    let active = true;

    getMissions()
      .then((items) => {
        if (active && Array.isArray(items)) {
          setMissions(items);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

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
    let active = true;

    setRatesLoading(true);
    getRates("EUR").then((result) => {
      if (!active) return;
      if (result.ok) {
        setRates(result.data);
        setRatesError("");
      } else {
        setRates(null);
        setRatesError(result.message);
      }
      setRatesLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="card heroCard">
        <h2 className="pageTitle heroTitle">
          Trouvez la mission qui vous correspond
        </h2>
        <p className="muted heroTagline">
          PayMentor connecte freelances et entreprises avec des missions claires
          et des budgets transparents.
        </p>
      </div>

      <div className="pageHeader">
        <h2 className="pageTitle">Missions</h2>
      </div>

      {user?.role === "FREELANCE" ? (
        <div className="card">
          <div className="pageHeader">
            <h3 className="cardTitle">Missions recommandees</h3>
            <Link className="btn btn-outline" to="/settings/profile">
              Completer mon profil
            </Link>
          </div>
          <div className="chipGroup">
            {(user.skills || []).length === 0 ? (
              <span className="muted">
                Ajoutez vos competences pour des recommandations plus precises.
              </span>
            ) : (
              user.skills.map((skill) => (
                <span key={skill} className="chip">
                  {skill}
                </span>
              ))
            )}
          </div>
        </div>
      ) : null}

      {user?.role === "COMPANY" ? (
        <div className="card">
          <div className="pageHeader">
            <h3 className="cardTitle">Publier plus vite</h3>
            <Link className="btn btn-outline" to="/dashboard">
              Publier une mission
            </Link>
          </div>
          <p className="muted">
            Centralisez vos missions et suivez vos candidatures en temps reel.
          </p>
        </div>
      ) : null}

      <div className="card">
        <h3 className="cardTitle">Conversion du budget</h3>
        {ratesLoading ? <p className="muted">Chargement des taux...</p> : null}
        {!ratesLoading ? <Alert type="error">{ratesError}</Alert> : null}
        {!ratesLoading && rates && rates.rates ? (
          <p className="meta">
            {baseAmount} {rates.base} approx{" "}
            {Math.round(baseAmount * rates.rates.USD || 0)} USD /{" "}
            {Math.round(baseAmount * rates.rates.GBP || 0)} GBP
          </p>
        ) : null}
      </div>

      {missions.length === 0 ? (
        <div className="card">
          <p className="muted">
            Aucune mission disponible pour le moment. Revenez plus tard ou
            contactez une entreprise pour publier une mission.
          </p>
        </div>
      ) : null}

      {missions.map((m) => (
        <div key={m._id} className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">
              <Link to={`/missions/${m._id}`}>{m.title}</Link>
            </h3>
            <Link className="btn btn-outline" to={`/missions/${m._id}`}>
              Voir
            </Link>
          </div>
          <div className="meta">
            Client:{" "}
            {m.company?._id || m.company ? (
              <Link to={`/companies/${m.company?._id || m.company}`}>
                {m.company?.companyName || m.company?.username || "Entreprise"}
              </Link>
            ) : (
              "Entreprise"
            )}
          </div>
          <div className="meta">Budget: {m.budget} EUR</div>
          <div className="meta">Status: {m.status}</div>
        </div>
      ))}
    </div>
  );
}
