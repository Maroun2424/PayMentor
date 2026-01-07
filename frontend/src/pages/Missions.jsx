import { useEffect, useState } from "react";
import api from "../api";

export default function Missions() {
  const [missions, setMissions] = useState([]);

  useEffect(() => {
    api.get("/missions")
      .then(res => setMissions(res.data))
      .catch(() => {});
  }, []);

  return (
    <div>
      <h2>Missions</h2>
      {missions.map(m => (
        <div key={m._id}>
          {m.title} — {m.budget}€
        </div>
      ))}
    </div>
  );
}
