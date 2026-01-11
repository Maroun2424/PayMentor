import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "./api";
import { clearToken, getToken } from "./authStore";

export default function NavBar() {
  const [token, setToken] = useState(getToken());
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    function syncToken() {
      setToken(getToken());
    }

    window.addEventListener("auth:changed", syncToken);
    window.addEventListener("storage", syncToken);

    return () => {
      window.removeEventListener("auth:changed", syncToken);
      window.removeEventListener("storage", syncToken);
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!token) {
      setUser(null);
      return;
    }

    api
      .get("/me")
      .then((res) => {
        if (active) {
          setUser(res.data);
        }
      })
      .catch((error) => {
        if (!active) return;
        if (error?.response?.status === 401) {
          clearToken();
          setUser(null);
          navigate("/login");
          return;
        }
        setUser(null);
      });

    return () => {
      active = false;
    };
  }, [token, navigate]);

  const initials = useMemo(() => {
    if (!user) return "";
    const label =
      user.role === "COMPANY" && user.companyName
        ? user.companyName
        : `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
          user.username ||
          "";
    const parts = label.split(" ").filter(Boolean);
    if (parts.length === 0) return "";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }, [user]);

  function logout() {
    clearToken();
    setUser(null);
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
        {token ? <Link to="/dashboard">Dashboard</Link> : null}
        {token && user?.role === "FREELANCE" ? (
          <Link to="/profile">Profil</Link>
        ) : null}
        {token && user?.role === "COMPANY" ? (
          <Link to="/company">Entreprise</Link>
        ) : null}
        {token ? <Link to="/settings/account">Parametres</Link> : null}

        <div className="spacer" />

        {token && initials ? (
          <Link className="navBadge" to="/me">
            {initials}
          </Link>
        ) : null}
        {token ? <button onClick={logout}>Logout</button> : null}
      </div>
    </div>
  );
}
