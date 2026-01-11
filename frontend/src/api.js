import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const mockMissions = [
  {
    _id: "1",
    title: "Landing page",
    budget: 800,
    status: "OPEN",
    description: "Creation d'une landing page simple et responsive.",
  },
  {
    _id: "2",
    title: "Dashboard analytics",
    budget: 1200,
    status: "IN_PROGRESS",
    description: "Mise en place d'un dashboard avec graphiques.",
  },
  {
    _id: "3",
    title: "Refonte UI",
    budget: 600,
    status: "DONE",
    description: "Refonte legere du design pour ameliorer l'UX.",
  },
];

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}

export async function getMe() {
  try {
    const res = await api.get("/me");
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Impossible de charger le profil."));
  }
}

export async function updateMe(payload) {
  try {
    const res = await api.patch("/me", payload);
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible de mettre a jour le profil.")
    );
  }
}

export async function getFreelancePublic(id) {
  try {
    const res = await api.get(`/freelances/${id}`);
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible de charger le profil.")
    );
  }
}

export async function getCompanyPublic(id) {
  try {
    const res = await api.get(`/companies/${id}`);
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible de charger l'entreprise.")
    );
  }
}

export async function getFreelanceReviews(id) {
  try {
    const res = await api.get(`/freelances/${id}/reviews`);
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible de charger les avis.")
    );
  }
}

export async function createReview(payload) {
  try {
    const res = await api.post("/reviews", payload);
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Impossible de creer l'avis."));
  }
}

export async function sendSupportMessage(payload) {
  try {
    const res = await api.post("/support/messages", payload);
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible d'envoyer le message.")
    );
  }
}

export async function getMissionById(id) {
  try {
    const res = await api.get(`/missions/${id}`);
    return res.data;
  } catch (error) {
    try {
      const listRes = await api.get("/missions");
      if (Array.isArray(listRes.data)) {
        const found = listRes.data.find((m) => String(m._id) === String(id));
        if (found) return found;
      }
    } catch (listError) {
      // Ignore list fallback errors.
    }

    const fallback =
      mockMissions.find((m) => String(m._id) === String(id)) || {
        _id: id,
        title: `Mission ${id}`,
        budget: "N/A",
        status: "UNKNOWN",
        description: "Details indisponibles en mode fallback.",
      };

    return fallback;
  }
}

export async function createMission(payload) {
  try {
    const res = await api.post("/missions", payload);
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Impossible de creer la mission."));
  }
}

export async function applyToMission(id) {
  try {
    const res = await api.post(`/missions/${id}/apply`);
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Impossible de candidater."));
  }
}

export async function getApplications(missionId) {
  try {
    const res = await api.get(`/missions/${missionId}/applications`);
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible de charger les candidatures.")
    );
  }
}

export async function getMyApplications() {
  try {
    const res = await api.get("/applications/me");
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible de charger vos candidatures.")
    );
  }
}

export async function updateApplication(appId, status) {
  try {
    const res = await api.patch(`/applications/${appId}`, { status });
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible de mettre a jour la candidature.")
    );
  }
}

export async function getRates(base = "EUR") {
  try {
    const res = await api.get(`/external/rates?base=${encodeURIComponent(base)}`);
    return { ok: true, data: res.data };
  } catch (error) {
    return {
      ok: false,
      message:
        error?.response?.data?.message ||
        "Service de conversion indisponible.",
    };
  }
}

export default api;
