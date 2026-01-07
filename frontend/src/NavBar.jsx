import { Link } from "react-router-dom";

export default function NavBar() {
  const token = localStorage.getItem("token");

  function logout() {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  return (
    <div style={{ display: "flex", gap: 12, padding: 12, borderBottom: "1px solid #333" }}>
      <Link to="/">Missions</Link>
      <Link to="/login">Login</Link>
      <Link to="/register">Register</Link>

      <div style={{ marginLeft: "auto" }}>
        {token ? <button onClick={logout}>Logout</button> : null}
      </div>
    </div>
  );
}
