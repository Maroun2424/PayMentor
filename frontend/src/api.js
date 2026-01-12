import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}

export async function register(payload) {
  try {
    const res = await api.post("/auth/register", payload);
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Impossible de creer le compte."));
  }
}

export async function login(payload) {
  try {
    const res = await api.post("/auth/login", payload);
    return res.data.token;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Impossible de se connecter."));
  }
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
    throw new Error(getErrorMessage(error, "Impossible de charger les avis."));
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

export async function getMissions() {
  const res = await api.get("/missions");
  return res.data;
}

export async function getMissionById(id) {
  try {
    const res = await api.get(`/missions/${id}`);
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Mission introuvable."));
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

export async function closeMission(id) {
  try {
    const res = await api.patch(`/missions/${id}/close`);
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible de fermer la mission.")
    );
  }
}

export async function completeMission(id) {
  try {
    const res = await api.patch(`/missions/${id}/complete`);
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible de terminer la mission.")
    );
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

export async function acceptApplication(appId) {
  try {
    const res = await api.patch(`/applications/${appId}/accept`);
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible d'accepter la candidature.")
    );
  }
}

export async function rejectApplication(appId) {
  try {
    const res = await api.patch(`/applications/${appId}/reject`);
    return res.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "Impossible de rejeter la candidature.")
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
