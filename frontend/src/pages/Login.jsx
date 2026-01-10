import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { login as loginRequest } from "../api";
import { useAuth } from "../auth/AuthContext";
import Notice from "../components/Notice";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleLogin(e) {
    e.preventDefault();
    setNotice(null);
    if (!username || !password) {
      setNotice({ type: "error", message: "Tous les champs sont requis." });
      return;
    }

    setLoading(true);
    try {
      const token = await loginRequest({ username, password });
      login(token);
      navigate("/missions");
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (location.state?.notice) {
      setNotice(location.state.notice);
    }
  }, [location.state]);

  return (
    <div className="card">
      <h2>Login</h2>
      <Notice type={notice?.type}>{notice?.message}</Notice>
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
          <button disabled={loading}>{loading ? "..." : "Login"}</button>
        </div>
      </form>
    </div>
  );
}
