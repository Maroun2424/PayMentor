import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getMissionById } from "../api";

export default function MissionDetail() {
  const { id } = useParams();
  const [mission, setMission] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    setLoading(true);
    getMissionById(id)
      .then((data) => {
        if (active) {
          setMission(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setMission(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div>
      <div className="pageHeader">
        <h2 className="pageTitle">Detail mission</h2>
        <Link className="btn btn-outline" to="/missions">
          Retour
        </Link>
      </div>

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
        </div>
      ) : null}
    </div>
  );
}
