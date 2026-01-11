import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMe, updateMe } from "../api";
import Alert from "../components/Alert";

export default function Settings() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMe()
      .then((data) => {
        if (!active) return;
        setUser(data);
        setForm({
          headline: data.headline || "",
          skills: (data.skills || []).join(", "),
          bio: data.bio || "",
          dailyRate: data.dailyRate || "",
          location: data.location || "",
          linkedinUrl: data.linkedinUrl || "",
          portfolioUrl: data.portfolioUrl || "",
          cvUrl: data.cvUrl || "",
          availability: data.availability || "",
          companyName: data.companyName || "",
          companyDescription: data.companyDescription || "",
          websiteUrl: data.websiteUrl || "",
        });
      })
      .catch((error) => {
        if (!active) return;
        setMessageType("error");
        setMessage(error.message);
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setMessageType("info");
    try {
      const payload =
        user?.role === "COMPANY"
          ? {
              companyName: form.companyName,
              companyDescription: form.companyDescription,
              websiteUrl: form.websiteUrl,
              linkedinUrl: form.linkedinUrl,
            }
          : {
              headline: form.headline,
              skills: form.skills,
              bio: form.bio,
              dailyRate: form.dailyRate ? Number(form.dailyRate) : null,
              location: form.location,
              linkedinUrl: form.linkedinUrl,
              portfolioUrl: form.portfolioUrl,
              cvUrl: form.cvUrl,
              availability: form.availability,
            };

      const updated = await updateMe(payload);
      setUser(updated);
      setMessageType("success");
      setMessage("Informations mises a jour.");
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    }
  }

  return (
    <div className="card">
      <div className="pageHeader">
        <h2 className="pageTitle">Parametres</h2>
        {user?.role === "COMPANY" ? (
          <Link className="btn btn-outline" to="/company">
            Retour entreprise
          </Link>
        ) : (
          <Link className="btn btn-outline" to="/profile">
            Retour profil
          </Link>
        )}
      </div>
      {loading ? <p className="muted">Chargement...</p> : null}
      <Alert type={messageType}>{message}</Alert>
      {!loading && user ? (
        <form onSubmit={handleSubmit} className="formStack">
          {user.role === "FREELANCE" ? (
            <>
              <div className="formRow">
                <input
                  placeholder="Headline"
                  value={form.headline}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, headline: e.target.value }))
                  }
                />
                <input
                  placeholder="Competences (separees par des virgules)"
                  value={form.skills}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, skills: e.target.value }))
                  }
                />
              </div>
              <div className="formRow">
                <input
                  placeholder="TJM"
                  type="number"
                  value={form.dailyRate}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, dailyRate: e.target.value }))
                  }
                />
                <input
                  placeholder="Localisation"
                  value={form.location}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, location: e.target.value }))
                  }
                />
              </div>
              <div className="formRow">
                <input
                  placeholder="LinkedIn"
                  value={form.linkedinUrl}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      linkedinUrl: e.target.value,
                    }))
                  }
                />
                <input
                  placeholder="Portfolio"
                  value={form.portfolioUrl}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      portfolioUrl: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="formRow">
                <input
                  placeholder="CV (lien)"
                  value={form.cvUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, cvUrl: e.target.value }))
                  }
                />
                <input
                  placeholder="Disponibilite"
                  value={form.availability}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      availability: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="formRow">
                <textarea
                  placeholder="Bio"
                  value={form.bio}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, bio: e.target.value }))
                  }
                />
              </div>
            </>
          ) : (
            <>
              <div className="formRow">
                <input
                  placeholder="Nom de l'entreprise"
                  value={form.companyName}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      companyName: e.target.value,
                    }))
                  }
                />
                <input
                  placeholder="Site web"
                  value={form.websiteUrl}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      websiteUrl: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="formRow">
                <input
                  placeholder="LinkedIn"
                  value={form.linkedinUrl}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      linkedinUrl: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="formRow">
                <textarea
                  placeholder="Description"
                  value={form.companyDescription}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      companyDescription: e.target.value,
                    }))
                  }
                />
              </div>
            </>
          )}
          <div className="actions">
            <button>Enregistrer</button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
