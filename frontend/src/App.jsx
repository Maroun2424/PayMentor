import { Routes, Route } from "react-router-dom";
import "./App.css";
import NavBar from "./NavBar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Missions from "./pages/Missions";
import MissionDetail from "./pages/MissionDetail";

export default function App() {
  return (
    <div className="app">
      <NavBar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Missions />} />
          <Route path="/missions" element={<Missions />} />
          <Route path="/missions/:id" element={<MissionDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </div>
  );
}
