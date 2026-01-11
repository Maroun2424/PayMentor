import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api";
import Alert from "../components/Alert";
import { setToken } from "../authStore";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.username) {
      setUsername(location.state.username);
    }
  }, [location.state]);

  async function handleLogin(e) {
    e.preventDefault();
    setMessage("");
    setMessageType("");
    try {
      setLoading(true);
      const res = await api.post("/auth/login", { username, password });
      setToken(res.data.token);
      setMessageType("success");
      setMessage("Connexion reussie.");
      navigate("/missions");
    } catch (error) {
      setMessage(
        error?.response?.data?.message || "Impossible de se connecter."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card authCard">
      <div className="authGrid">
        <div className="authInfo">
          <h2>Connexion</h2>
          <p className="muted">
            Accedez a vos missions, candidatures et espaces entreprise.
          </p>
          <div className="meta">Besoin d'un compte ?</div>
          <Link className="btn btn-outline" to="/register">
            Creer un compte
          </Link>
        </div>
        <div className="authForm">
          <Alert type={messageType || "info"}>{message}</Alert>
          <form onSubmit={handleLogin}>
            <div className="formRow">
              <input
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <input
                type="password"
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="formRow formRowSplit">
              <label className="checkboxRow">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Se souvenir de moi</span>
              </label>
              <span className="linkMuted">Mot de passe oublie</span>
            </div>
            <button disabled={loading}>
              {loading ? "Connexion..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );

}
