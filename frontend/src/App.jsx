import { Routes, Route } from "react-router-dom";
import NavBar from "./NavBar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Missions from "./pages/Missions";

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<Missions />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </>
  );
}
