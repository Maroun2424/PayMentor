import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createMission, getMissions } from "../api";
import { useAuth } from "../auth/AuthContext";
import Notice from "../components/Notice";

export default function Missions() {
  const { user, loading: authLoading } = useAuth();
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fallback, setFallback] = useState(false);
  const [notice, setNotice] = useState(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    budget: "",
  });

  async function loadMissions() {
    setLoading(true);
    try {
      const res = await getMissions();
      setMissions(res.items || []);
      setFallback(Boolean(res.fallback));
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMissions();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setNotice(null);
    if (!form.title || !form.description || !form.budget) {
      setNotice({ type: "error", message: "Tous les champs sont requis." });
      return;
    }

    try {
      await createMission(form);
      setForm({ title: "", description: "", budget: "" });
      await loadMissions();
      setNotice({ type: "success", message: "Mission creee." });
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    }
  }

  return (
    <div>
      <div className="pageHeader">
        <h2 className="pageTitle">Missions</h2>
        {fallback ? <span className="badge">Mode fallback</span> : null}
      </div>

      <Notice type={notice?.type}>{notice?.message}</Notice>

      {authLoading ? (
        <div className="card">
          <p className="muted">Chargement...</p>
        </div>
      ) : null}

      {!authLoading && user?.role === "COMPANY" ? (
        <div className="card">
          <h3 className="cardTitle">Creer une mission</h3>
          <form onSubmit={handleCreate}>
            <div className="formStack">
              <input
                placeholder="Titre"
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
              />
              <input
                placeholder="Description"
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
              <input
                type="number"
                placeholder="Budget"
                value={form.budget}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, budget: e.target.value }))
                }
              />
              <div className="actions">
                <button type="submit">Publier</button>
              </div>
            </div>
          </form>
        </div>
      ) : null}

      {loading ? (
        <div className="card">
          <p className="muted">Chargement des missions...</p>
        </div>
      ) : null}

      {!loading && missions.length === 0 ? (
        <div className="card">
          <p className="muted">
            Aucune mission pour l'instant (normal si le backend n'a pas encore
            cree de missions).
          </p>
        </div>
      ) : null}

      {!loading
        ? missions.map((m) => (
            <div key={m._id} className="card">
              <div className="cardHeader">
                <h3 className="cardTitle">
                  <Link to={`/missions/${m._id}`}>{m.title}</Link>
                </h3>
                <Link className="btn btn-outline" to={`/missions/${m._id}`}>
                  Voir
                </Link>
              </div>
              <div className="meta">Budget: {m.budget} EUR</div>
              <div className="meta">Status: {m.status}</div>
            </div>
          ))
        : null}
    </div>
  );
}
