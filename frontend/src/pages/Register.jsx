import { useState } from "react";
import api from "../api";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("FREELANCE");

  async function handleRegister(e) {
    e.preventDefault();
    await api.post("/auth/register", { username, password, role });
    alert("Register OK");
  }

  return (
  <div className="card">
    <h2>Register</h2>
    <form onSubmit={handleRegister}>
      <div className="formRow">
        <input placeholder="username" onChange={e => setUsername(e.target.value)} />
        <input type="password" placeholder="password" onChange={e => setPassword(e.target.value)} />
        <select onChange={e => setRole(e.target.value)} defaultValue="FREELANCE">
          <option value="FREELANCE">FREELANCE</option>
          <option value="COMPANY">COMPANY</option>
        </select>
        <button>Register</button>
      </div>
    </form>
  </div>
);

}
