import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import Alert from "../components/Alert";

export default function Register() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("FREELANCE");
  const [companyName, setCompanyName] = useState("");
  const [headline, setHeadline] = useState("");
  const [dailyRate, setDailyRate] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleRegister(e) {
    e.preventDefault();
    setMessage("");
    setMessageType("");
    try {
      setLoading(true);
      await api.post("/auth/register", {
        firstName,
        lastName,
        username,
        password,
        role,
        companyName: role === "COMPANY" ? companyName : "",
        headline: role === "FREELANCE" ? headline : "",
        dailyRate: role === "FREELANCE" && dailyRate ? Number(dailyRate) : null,
      });
      setMessageType("success");
      setMessage("Compte cree. Redirection...");
      navigate("/login", { state: { username } });
    } catch (error) {
      setMessage(
        error?.response?.data?.message || "Impossible de creer le compte."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(type) {
    if (type === "company") {
      setRole("COMPANY");
      setFirstName("Claire");
      setLastName("Martin");
      setCompanyName("NovaTech");
      setHeadline("");
      setDailyRate("");
      setUsername("company1");
      setPassword("demo123");
    } else {
      setRole("FREELANCE");
      setFirstName("Lina");
      setLastName("Dupont");
      setCompanyName("");
      setHeadline("UX/UI Designer");
      setDailyRate("450");
      setUsername("freelance1");
      setPassword("demo123");
    }
  }

  return (
    <div className="card authCard">
      <div className="authGrid">
        <div className="authInfo">
          <h2>Creer un compte PayMentor</h2>
          <p className="muted">
            Rejoignez une plateforme claire et pro pour publier ou trouver des
            missions.
          </p>
          <div className="demoBlock">
            <div className="meta">Comptes demo</div>
            <div className="actions">
              <button
                type="button"
                className="btn-outline"
                onClick={() => fillDemo("company")}
              >
                Company demo
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => fillDemo("freelance")}
              >
                Freelance demo
              </button>
            </div>
          </div>
        </div>

        <div className="authForm">
          <Alert type={messageType || "info"}>{message}</Alert>
          <form onSubmit={handleRegister}>
            <div className="formRow">
              <input
                placeholder="first name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              <input
                placeholder="last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
            <div className="formRow">
              <input
                placeholder="email (optionnel)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="formRow">
              <input
                type="password"
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <select onChange={(e) => setRole(e.target.value)} value={role}>
                <option value="FREELANCE">FREELANCE</option>
                <option value="COMPANY">COMPANY</option>
              </select>
            </div>
            {role === "COMPANY" ? (
              <div className="formRow">
                <input
                  placeholder="company name (optional)"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
            ) : null}
            {role === "FREELANCE" ? (
              <div className="formRow">
                <input
                  placeholder="headline (optional)"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                />
                <input
                  type="number"
                  placeholder="daily rate (optional)"
                  value={dailyRate}
                  onChange={(e) => setDailyRate(e.target.value)}
                />
              </div>
            ) : null}
            <label className="checkboxRow">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
              />
              <span>J'accepte les CGU (non bloquant)</span>
            </label>
            <button disabled={loading}>
              {loading ? "Creation..." : "Register"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
