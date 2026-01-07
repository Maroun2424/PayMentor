import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Missions() {
  const [missions, setMissions] = useState([]);

  useEffect(() => {
    api
      .get("/missions")
      .then((res) => setMissions(res.data))
      .catch(() => {});
  }, []);

  return (
    <div>
      <div className="pageHeader">
        <h2 className="pageTitle">Missions</h2>
      </div>

      {missions.length === 0 ? (
        <div className="card">
          <p className="muted">
            Aucune mission pour l'instant (normal si le backend n'a pas encore
            cree de missions).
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
          <div className="meta">Budget: {m.budget} EUR</div>
          <div className="meta">Status: {m.status}</div>
        </div>
      ))}
    </div>
  );
}
