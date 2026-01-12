import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getFreelancePublic, getFreelanceReviews } from "../api";
import Alert from "../components/Alert";

export default function PublicFreelance() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [freelance, setFreelance] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ avg: 0, count: 0 });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([getFreelancePublic(id), getFreelanceReviews(id)])
      .then(([profile, reviewData]) => {
        if (!active) return;
        setFreelance(profile);
        setReviews(reviewData.reviews || []);
        setStats({ avg: reviewData.avg || 0, count: reviewData.count || 0 });
      })
      .catch((error) => {
        if (!active) return;
        setMessage(error.message || "Profil indisponible.");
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
        <h2 className="pageTitle">Profil freelance</h2>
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
      {!loading && freelance ? (
        <div className="profileGrid">
          <div className="infoCard">
            <div className="cardTitle">
              {freelance.firstName} {freelance.lastName}
            </div>
            <div className="meta">{freelance.headline}</div>
            <div className="meta">TJM: {freelance.dailyRate || "N/A"} EUR</div>
            <div className="meta">Localisation: {freelance.location || "N/A"}</div>
            <div className="meta">Disponibilite: {freelance.availability || "N/A"}</div>
            <div className="linkList">
              {freelance.linkedinUrl ? (
                <a href={freelance.linkedinUrl} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              ) : null}
              {freelance.portfolioUrl ? (
                <a href={freelance.portfolioUrl} target="_blank" rel="noreferrer">
                  Portfolio
                </a>
              ) : null}
              {freelance.cvUrl ? (
                <a href={freelance.cvUrl} target="_blank" rel="noreferrer">
                  CV
                </a>
              ) : null}
            </div>
          </div>
          <div className="infoCard">
            <div className="meta">Competences</div>
            <div className="chipGroup">
              {(freelance.skills || []).length === 0 ? (
                <span className="muted">Aucune competence renseignee.</span>
              ) : (
                freelance.skills.map((skill) => (
                  <span key={skill} className="chip">
                    {skill}
                  </span>
                ))
              )}
            </div>
            <div className="meta">Bio</div>
            <p className="cardBody">{freelance.bio || "N/A"}</p>
          </div>
          <div className="infoCard">
            <div className="meta">Avis</div>
            <div className="cardTitle">
              {stats.avg.toFixed(1)} / 5 ({stats.count})
            </div>
            {reviews.length === 0 ? (
              <p className="muted">Aucun avis pour le moment.</p>
            ) : (
              reviews.map((review) => (
                <div key={review._id} className="reviewItem">
                  <div className="meta">
                    {review.company?.companyName ||
                      review.company?.firstName ||
                      "Entreprise"}
                  </div>
                  <div className="cardTitle">{review.rating} / 5</div>
                  <p className="cardBody">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
