import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register as registerRequest } from "../api";
import Notice from "../components/Notice";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("FREELANCE");
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleRegister(e) {
    e.preventDefault();
    setNotice(null);
    if (!username || !password || !role) {
      setNotice({ type: "error", message: "Tous les champs sont requis." });
      return;
    }

    setLoading(true);
    try {
      await registerRequest({ username, password, role });
      navigate("/login", {
        state: { notice: { type: "success", message: "Compte cree." } },
      });
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h2>Register</h2>
      <Notice type={notice?.type}>{notice?.message}</Notice>
      <form onSubmit={handleRegister}>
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
          <select
            onChange={(e) => setRole(e.target.value)}
            value={role}
          >
            <option value="FREELANCE">FREELANCE</option>
            <option value="COMPANY">COMPANY</option>
          </select>
          <button disabled={loading}>{loading ? "..." : "Register"}</button>
        </div>
      </form>
    </div>
  );
}
