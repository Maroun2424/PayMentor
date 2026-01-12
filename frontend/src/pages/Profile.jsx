import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getFreelanceReviews, getMe } from "../api";
import Alert from "../components/Alert";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ avg: 0, count: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    getMe()
      .then((data) => {
        if (!active) return;
        if (data.role === "COMPANY") {
          navigate("/company", { replace: true });
          return;
        }
        setUser(data);
        setMessage("");
        return getFreelanceReviews(data.id);
      })
      .then((reviewData) => {
        if (!active || !reviewData) return;
        setReviews(reviewData.reviews || []);
        setStats({ avg: reviewData.avg || 0, count: reviewData.count || 0 });
      })
      .catch((error) => {
        if (!active) return;
        if (error?.response?.status === 401) {
          navigate("/login");
          return;
        }
        setMessage(
          error?.response?.data?.message || "Impossible de charger le profil."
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
        <h2 className="pageTitle">Mon profil</h2>
        <Link className="btn btn-outline" to="/settings/profile">
          Modifier
        </Link>
      </div>
      {loading ? <p className="muted">Chargement...</p> : null}
      <Alert type="error">{message}</Alert>
      {!loading && user ? (
        <div className="profileGrid">
          <div className="infoCard">
            <div className="meta">Nom</div>
            <div className="cardTitle">
              {user.firstName} {user.lastName}
            </div>
            <div className="meta">Headline</div>
            <div className="cardTitle">{user.headline || "N/A"}</div>
            <div className="meta">TJM</div>
            <div className="cardTitle">
              {user.dailyRate ? `${user.dailyRate} EUR` : "N/A"}
            </div>
            <div className="meta">Localisation</div>
            <div className="cardTitle">{user.location || "N/A"}</div>
            <div className="meta">Disponibilite</div>
            <div className="cardTitle">{user.availability || "N/A"}</div>
            <div className="linkList">
              {user.linkedinUrl ? (
                <a href={user.linkedinUrl} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              ) : null}
              {user.portfolioUrl ? (
                <a href={user.portfolioUrl} target="_blank" rel="noreferrer">
                  Portfolio
                </a>
              ) : null}
              {user.cvUrl ? (
                <a href={user.cvUrl} target="_blank" rel="noreferrer">
                  CV
                </a>
              ) : null}
            </div>
            {user.role === "FREELANCE" ? (
              <>
                <div className="meta">Solde gagne</div>
                <div className="cardTitle">{user.balance ?? 0} EUR</div>
                <p className="meta">
                  Montant cumule via vos missions sur la plateforme.
                </p>
              </>
            ) : null}
          </div>
          <div className="infoCard">
            <div className="meta">Competences</div>
            <div className="chipGroup">
              {(user.skills || []).length === 0 ? (
                <span className="muted">Aucune competence renseignee.</span>
              ) : (
                user.skills.map((skill) => (
                  <span key={skill} className="chip">
                    {skill}
                  </span>
                ))
              )}
            </div>
            <div className="meta">Bio</div>
            <p className="cardBody">{user.bio || "N/A"}</p>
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
