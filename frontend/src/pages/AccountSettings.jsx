import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Alert from "../components/Alert";
import api from "../api";
import { clearToken } from "../authStore";

export default function AccountSettings() {
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleEmailUpdate(e) {
    e.preventDefault();
    setMessage("");
    setMessageType("info");
    try {
      setLoading(true);
      await api.patch("/account/email", { email });
      setMessageType("success");
      setMessage("Email mis a jour.");
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordUpdate(e) {
    e.preventDefault();
    setMessage("");
    setMessageType("info");
    try {
      setLoading(true);
      await api.patch("/account/password", { currentPassword, newPassword });
      setMessageType("success");
      setMessage("Mot de passe mis a jour.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteAccount() {
    setMessage("");
    setMessageType("info");
    try {
      setLoading(true);
      await api.delete("/account");
      clearToken();
      navigate("/login");
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <div className="pageHeader">
        <h2 className="pageTitle">Parametres compte</h2>
      </div>
      <Alert type={messageType}>{message}</Alert>
      <div className="settingsGrid">
        <div className="infoCard">
          <h3 className="cardTitle">Modifier email</h3>
          <form onSubmit={handleEmailUpdate} className="formStack">
            <input
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button disabled={loading}>Mettre a jour</button>
          </form>
        </div>
        <div className="infoCard">
          <h3 className="cardTitle">Changer mot de passe</h3>
          <form onSubmit={handlePasswordUpdate} className="formStack">
            <input
              type="password"
              placeholder="Mot de passe actuel"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <input
              type="password"
              placeholder="Nouveau mot de passe"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button disabled={loading}>Mettre a jour</button>
          </form>
        </div>
        <div className="infoCard dangerCard">
          <h3 className="cardTitle">Supprimer le compte</h3>
          <p className="muted">
            Cette action est irreversible. Vos donnees seront supprimees.
          </p>
          <button className="btn btn-outline" onClick={handleDeleteAccount} disabled={loading}>
            Supprimer mon compte
          </button>
        </div>
      </div>
    </div>
  );
}
