import { useState } from "react";
import api from "../api";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    const res = await api.post("/auth/login", { username, password });
    localStorage.setItem("token", res.data.token);
    alert("Login OK");
  }

  return (
  <div className="card">
    <h2>Login</h2>
    <form onSubmit={handleLogin}>
      <div className="formRow">
        <input placeholder="username" onChange={e => setUsername(e.target.value)} />
        <input type="password" placeholder="password" onChange={e => setPassword(e.target.value)} />
        <button>Login</button>
      </div>
    </form>
  </div>
);

}
