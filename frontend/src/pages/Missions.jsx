import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMe, getMissions, getRates } from "../api";
import Alert from "../components/Alert";

export default function Missions() {
  const [missions, setMissions] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [selectedModes, setSelectedModes] = useState([]);
  const [locationFilter, setLocationFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [rates, setRates] = useState(null);
  const [ratesLoading, setRatesLoading] = useState(true);
  const [ratesError, setRatesError] = useState("");
  const [user, setUser] = useState(null);
  const baseAmount = 1000;

  useEffect(() => {
    let active = true;

    getMissions()
      .then((items) => {
        if (active && Array.isArray(items)) {
          const sorted = [...items].sort((a, b) => {
            const aTime = new Date(a.createdAt || 0).getTime();
            const bTime = new Date(b.createdAt || 0).getTime();
            return bTime - aTime;
          });
          setMissions(sorted);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const filteredMissions = missions.filter((m) => {
    const status = m.status || "OPEN";
    const mode = m.workMode || "REMOTE";
    const statusMatch =
      selectedStatuses.length === 0 || selectedStatuses.includes(status);
    const modeMatch =
      selectedModes.length === 0 || selectedModes.includes(mode);
    const locationMatch =
      locationFilter.trim().length === 0 ||
      String(m.location || "")
        .toLowerCase()
        .includes(locationFilter.trim().toLowerCase());
    const publishAt = m.publishAt || m.createdAt;
    const createdAt = publishAt ? new Date(publishAt).getTime() : null;
    const fromMatch = !dateFrom
      ? true
      : createdAt !== null &&
        createdAt >= new Date(`${dateFrom}T00:00:00`).getTime();
    const toMatch = !dateTo
      ? true
      : createdAt !== null &&
        createdAt <= new Date(`${dateTo}T23:59:59`).getTime();
    return statusMatch && modeMatch && locationMatch && fromMatch && toMatch;
  });

  const filterLabel =
    selectedStatuses.length === 0 &&
    selectedModes.length === 0 &&
    locationFilter.trim().length === 0 &&
    !dateFrom &&
    !dateTo
      ? "ALL"
      : `${
          selectedStatuses.length +
          selectedModes.length +
          (locationFilter ? 1 : 0) +
          (dateFrom ? 1 : 0) +
          (dateTo ? 1 : 0)
        } filtres`;

  useEffect(() => {
    let active = true;
    getMe()
      .then((data) => {
        if (active) setUser(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    setRatesLoading(true);
    getRates("EUR").then((result) => {
      if (!active) return;
      if (result.ok) {
        setRates(result.data);
        setRatesError("");
      } else {
        setRates(null);
        setRatesError(result.message);
      }
      setRatesLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const formatDate = (value) => {
    if (!value) return "N/A";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "N/A";
    return date.toLocaleDateString("fr-FR");
  };

  return (
    <div>
      <div className="card heroCard">
        <h2 className="pageTitle heroTitle">
          Trouvez la mission qui vous correspond
        </h2>
        <p className="muted heroTagline">
          PayMentor connecte freelances et entreprises avec des missions claires
          et des budgets transparents.
        </p>
      </div>

      <div className="pageHeader">
        <h2 className="pageTitle">Missions</h2>
      </div>
      <div className="actions">
        <div style={{ position: "relative" }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setFiltersOpen((prev) => !prev)}
          >
            Filtres: {filterLabel}
          </button>
          {filtersOpen ? (
            <div className="filterMenu">
              <div className="filterSection">
                <div className="meta">Statut</div>
                {["OPEN", "IN_PROGRESS", "DONE", "CLOSED"].map((status) => (
                  <label key={status} className="checkboxRow">
                    <input
                      type="checkbox"
                      checked={selectedStatuses.includes(status)}
                      onChange={(e) => {
                        setSelectedStatuses((prev) =>
                          e.target.checked
                            ? [...prev, status]
                            : prev.filter((s) => s !== status)
                        );
                      }}
                    />
                    <span>{status}</span>
                  </label>
                ))}
              </div>
              <div className="filterSection">
                <div className="meta">Mode</div>
                {[
                  { value: "REMOTE", label: "Distanciel" },
                  { value: "ONSITE", label: "Presentiel" },
                ].map((mode) => (
                  <label key={mode.value} className="checkboxRow">
                    <input
                      type="checkbox"
                      checked={selectedModes.includes(mode.value)}
                      onChange={(e) => {
                        setSelectedModes((prev) =>
                          e.target.checked
                            ? [...prev, mode.value]
                            : prev.filter((m) => m !== mode.value)
                        );
                      }}
                    />
                    <span>{mode.label}</span>
                  </label>
                ))}
              </div>
              <div className="filterSection">
                <div className="meta">Lieu (presentiel)</div>
                <input
                  placeholder="Ex: Paris"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                />
              </div>
              <div className="filterSection">
                <div className="meta">Date de publication</div>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
              <div className="actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setSelectedStatuses([]);
                    setSelectedModes([]);
                    setLocationFilter("");
                    setDateFrom("");
                    setDateTo("");
                  }}
                >
                  Effacer
                </button>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                >
                  Fermer
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {user?.role === "FREELANCE" ? (
        <div className="card">
          <div className="pageHeader">
            <h3 className="cardTitle">Missions recommandees</h3>
            <div className="inlineActions">
              <Link className="btn btn-outline" to="/settings/profile">
                Completer mon profil
              </Link>
              <Link className="btn btn-outline" to="/dashboard">
                Mes candidatures
              </Link>
            </div>
          </div>
          <div className="chipGroup">
            {(user.skills || []).length === 0 ? (
              <span className="muted">
                Ajoutez vos competences pour des recommandations plus precises.
              </span>
            ) : (
              user.skills.map((skill) => (
                <span key={skill} className="chip">
                  {skill}
                </span>
              ))
            )}
          </div>
        </div>
      ) : null}

      {user?.role === "COMPANY" ? (
        <div className="card">
          <div className="pageHeader">
            <h3 className="cardTitle">Publier plus vite</h3>
            <div className="inlineActions">
              <Link className="btn btn-outline" to="/dashboard">
                Tableau de bord
              </Link>
              <Link className="btn" to="/dashboard">
                Publier une mission
              </Link>
            </div>
          </div>
          <p className="muted">
            Centralisez vos missions et suivez vos candidatures en temps reel.
          </p>
        </div>
      ) : null}

      <div className="card">
        <h3 className="cardTitle">Conversion du budget</h3>
        {ratesLoading ? <p className="muted">Chargement des taux...</p> : null}
        {!ratesLoading ? <Alert type="error">{ratesError}</Alert> : null}
        {!ratesLoading && rates && rates.rates ? (
          <p className="meta">
            {baseAmount} {rates.base} approx{" "}
            {Math.round(baseAmount * rates.rates.USD || 0)} USD /{" "}
            {Math.round(baseAmount * rates.rates.GBP || 0)} GBP
          </p>
        ) : null}
      </div>

      {filteredMissions.length === 0 ? (
        <div className="card">
          <p className="muted">
            Aucune mission disponible pour le moment. Revenez plus tard ou
            contactez une entreprise pour publier une mission.
          </p>
        </div>
      ) : null}

      {filteredMissions.map((m) => {
        const statusLabel = m.status || "OPEN";
        return (
          <div key={m._id} className="card">
            <div className="cardHeader">
              <h3 className="cardTitle">
                <Link to={`/missions/${m._id}`}>{m.title}</Link>
              </h3>
              <div className="inlineActions">
                <span
                  className={`statusBadge status-${statusLabel.toLowerCase()}`}
                >
                  {statusLabel}
                </span>
                <Link className="btn btn-outline" to={`/missions/${m._id}`}>
                  Voir
                </Link>
              </div>
            </div>
            <div className="meta">
              Client:{" "}
              {m.company?._id || m.company ? (
                <Link to={`/companies/${m.company?._id || m.company}`}>
                  {m.company?.companyName || m.company?.username || "Entreprise"}
                </Link>
              ) : (
                "Entreprise"
              )}
            </div>
          <div className="meta">Budget: {m.budget} EUR</div>
          <div className="meta">Status: {statusLabel}</div>
          <div className="meta">
            Mode:{" "}
            {m.workMode === "ONSITE"
              ? `Presentiel${m.location ? ` - ${m.location}` : ""}`
              : "Distanciel"}
          </div>
          <div className="meta">
            Publiee le: {formatDate(m.publishAt || m.createdAt)}
          </div>
            {user?.role === "FREELANCE" ? (
              <div className="actions">
                <Link className="btn btn-outline" to={`/missions/${m._id}`}>
                  Voir la mission
                </Link>
                <Link className="btn btn-outline" to="/dashboard">
                  Mes candidatures
                </Link>
              </div>
            ) : null}
            {user?.role === "COMPANY" &&
            String(m.company?._id || m.company) === String(user.id) ? (
              <div className="actions">
                <Link className="btn" to={`/missions/${m._id}`}>
                  Gérer cette mission
                </Link>
                <Link className="btn btn-outline" to="/dashboard">
                  Suivre les candidatures
                </Link>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
