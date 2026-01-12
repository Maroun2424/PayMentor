import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "./api";
import { clearToken, getToken } from "./authStore";
import { getNotifications, clearNotifications } from "./notifications";

export default function NavBar() {
  const [token, setToken] = useState(getToken());
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState(getNotifications());
  const [showNotif, setShowNotif] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    function syncToken() {
      setToken(getToken());
    }

    window.addEventListener("auth:changed", syncToken);

    return () => {
      window.removeEventListener("auth:changed", syncToken);
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!token) {
      setUser(null);
      return;
    }

    const load = () =>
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
        });

    load();
    const timer = setInterval(load, 15000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [token, navigate]);

  useEffect(() => {
    // simulate initial seed
    setNotifications(getNotifications());
  }, []);

  useEffect(() => {
    // clear notifications on navigation to avoid accumulation
    setNotifications([]);
    clearNotifications();
  }, [location.pathname]);

  function isActive(path) {
    if (path === "/missions" && location.pathname === "/") return true;
    return location.pathname === path || location.pathname.startsWith(path + "/");
  }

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
        <Link className={isActive("/missions") ? "active" : ""} to="/missions">
          Missions
        </Link>
        {token ? (
          <Link className={isActive("/dashboard") ? "active" : ""} to="/dashboard">
            Dashboard
          </Link>
        ) : null}
        {token && user?.role === "FREELANCE" ? (
          <Link className={isActive("/profile") ? "active" : ""} to="/profile">
            Profil
          </Link>
        ) : null}
        {token && user?.role === "COMPANY" ? (
          <Link className={isActive("/company") ? "active" : ""} to="/company">
            Entreprise
          </Link>
        ) : null}
        {!token ? (
          <Link className={isActive("/login") ? "active" : ""} to="/login">
            Login
          </Link>
        ) : null}
        {!token ? (
          <Link className={isActive("/register") ? "active" : ""} to="/register">
            Register
          </Link>
        ) : null}
        {token ? (
          <Link
            className={isActive("/settings/account") ? "active" : ""}
            to="/settings/account"
          >
            Parametres
          </Link>
        ) : null}

        <div className="spacer" />

        {token && user?.role === "FREELANCE" ? (
          <span className="navBalance">
            {user.balance ?? 0} €
          </span>
        ) : null}

        {token ? (
          <div className="navBell">
            <button onClick={() => setShowNotif((prev) => !prev)} aria-label="Notifications">
              🔔
            </button>
            {notifications.length > 0 ? <span className="badgeDot" /> : null}
            {showNotif ? (
              <div className="navBellMenu">
                <h4>Notifications</h4>
                <ul>
                  {notifications.length === 0 ? (
                    <li>Aucune notification</li>
                  ) : (
                    notifications.slice(0, 6).map((n) => (
                      <li key={n.id}>{n.message}</li>
                    ))
                  )}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}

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
