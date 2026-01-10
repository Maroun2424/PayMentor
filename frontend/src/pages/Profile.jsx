import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Notice from "../components/Notice";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div>
      <div className="pageHeader">
        <h2 className="pageTitle">Profil</h2>
      </div>

      {!user ? (
        <Notice type="info">Profil indisponible. Veuillez vous reconnecter.</Notice>
      ) : (
        <div className="card">
          <div className="meta">Username</div>
          <div className="cardTitle">{user.username}</div>
          <div className="meta">Role</div>
          <div className="cardTitle">{user.role}</div>
          <div className="actions">
            <button onClick={handleLogout}>Logout</button>
          </div>
        </div>
      )}
    </div>
  );
}
