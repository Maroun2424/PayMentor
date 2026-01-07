import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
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

export default api;
