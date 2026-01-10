import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";

export default function NavBar() {
  const { token, user, logout: doLogout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    doLogout();
    navigate("/login");
  }

  return (
    <div className="nav">
      <div className="navInner">
        <Link className="brand" to="/missions">
          PayMentor
        </Link>
        <Link to="/missions">Missions</Link>
        {!token ? <Link to="/login">Login</Link> : null}
        {!token ? <Link to="/register">Register</Link> : null}
        {token ? <Link to="/me">Profil</Link> : null}

        <div className="spacer" />

        {token && user ? (
          <span className="userBadge">
            {user.username} ({user.role})
          </span>
        ) : null}
        {token ? <button onClick={handleLogout}>Logout</button> : null}
      </div>
    </div>
  );
}
