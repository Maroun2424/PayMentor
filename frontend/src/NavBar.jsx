import { Link } from "react-router-dom";

export default function NavBar() {
  const token = localStorage.getItem("token");

  function logout() {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  return (
    <div className="nav">
      <div className="navInner">
        <Link className="brand" to="/missions">
          M1G2
        </Link>
        <Link to="/missions">Missions</Link>
        <Link to="/login">Login</Link>
        <Link to="/register">Register</Link>

        <div className="spacer" />

        {token ? <button onClick={logout}>Logout</button> : null}
      </div>
    </div>
  );
}
