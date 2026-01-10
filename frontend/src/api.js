import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const MOCK_MISSIONS_KEY = "mock_missions";
const MOCK_APPS_KEY = "mock_applications";

const defaultMockMissions = [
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

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeLocal(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getMockMissions() {
  const stored = readLocal(MOCK_MISSIONS_KEY, null);
  if (stored) return stored;
  writeLocal(MOCK_MISSIONS_KEY, defaultMockMissions);
  return defaultMockMissions;
}

function setMockMissions(missions) {
  writeLocal(MOCK_MISSIONS_KEY, missions);
}

function getMockApplications() {
  return readLocal(MOCK_APPS_KEY, []);
}

function setMockApplications(applications) {
  writeLocal(MOCK_APPS_KEY, applications);
}

export function normalizeError(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Une erreur est survenue."
  );
}

export async function register({ username, password, role }) {
  try {
    await api.post("/auth/register", { username, password, role });
    return true;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
}

export async function login({ username, password }) {
  try {
    const res = await api.post("/auth/login", { username, password });
    return res.data.token;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
}

export async function getMe() {
  try {
    const res = await api.get("/me");
    return res.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
}

export async function getMissions() {
  try {
    const res = await api.get("/missions");
    return { items: res.data, fallback: false };
  } catch (error) {
    return { items: getMockMissions(), fallback: true };
  }
}

export async function getMissionById(id) {
  try {
    const res = await api.get(`/missions/${id}`);
    return { mission: res.data, fallback: false };
  } catch (error) {
    const { items } = await getMissions();
    const found = items.find((m) => String(m._id) === String(id));
    if (found) {
      return { mission: found, fallback: true };
    }
    return {
      mission: {
        _id: id,
        title: `Mission ${id}`,
        budget: "N/A",
        status: "UNKNOWN",
        description: "Details indisponibles en mode fallback.",
      },
      fallback: true,
    };
  }
}

export async function createMission({ title, description, budget }) {
  try {
    const res = await api.post("/missions", { title, description, budget });
    return res.data;
  } catch (error) {
    const missions = getMockMissions();
    const newMission = {
      _id: `mock-${Date.now()}`,
      title,
      description,
      budget: Number(budget),
      status: "OPEN",
    };
    const next = [newMission, ...missions];
    setMockMissions(next);
    return newMission;
  }
}

export async function applyToMission(id) {
  try {
    const res = await api.post(`/missions/${id}/apply`);
    return res.data;
  } catch (error) {
    const applications = getMockApplications();
    const newApplication = {
      _id: `app-${Date.now()}`,
      missionId: id,
      username: "Candidat",
      status: "PENDING",
    };
    const next = [newApplication, ...applications];
    setMockApplications(next);
    return newApplication;
  }
}

export async function getApplications(missionId) {
  try {
    const res = await api.get(`/missions/${missionId}/applications`);
    return res.data;
  } catch (error) {
    return getMockApplications().filter(
      (app) => String(app.missionId) === String(missionId)
    );
  }
}

export async function acceptApplication(appId) {
  try {
    const res = await api.patch(`/applications/${appId}/accept`);
    return res.data;
  } catch (error) {
    const applications = getMockApplications();
    const next = applications.map((app) =>
      String(app._id) === String(appId)
        ? { ...app, status: "ACCEPTED" }
        : app
    );
    setMockApplications(next);
    return next.find((app) => String(app._id) === String(appId));
  }
}

export default api;
