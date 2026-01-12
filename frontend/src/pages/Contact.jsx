import { useState } from "react";
import Alert from "../components/Alert";
import { sendSupportMessage } from "../api";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setMessageType("info");
    try {
      setLoading(true);
      await sendSupportMessage(form);
      setMessageType("success");
      setMessage("Message envoye. Merci !");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card authCard">
      <div className="authGrid">
        <div className="authInfo">
          <h2>Contact support</h2>
          <p className="muted">
            Une question sur PayMentor ? Notre equipe repond rapidement.
          </p>
        </div>
        <div className="authForm">
          <Alert type={messageType}>{message}</Alert>
          <form onSubmit={handleSubmit}>
            <div className="formRow">
              <input
                placeholder="Nom"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
              />
              <input
                placeholder="Email"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </div>
            <div className="formRow">
              <input
                placeholder="Sujet"
                value={form.subject}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, subject: e.target.value }))
                }
              />
            </div>
            <div className="formRow">
              <textarea
                placeholder="Votre message"
                value={form.message}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, message: e.target.value }))
                }
              />
            </div>
            <button disabled={loading}>
              {loading ? "Envoi..." : "Envoyer"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
