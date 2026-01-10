import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import NavBar from "./NavBar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Missions from "./pages/Missions";
import MissionDetail from "./pages/MissionDetail";
import Profile from "./pages/Profile";
import Notice from "./components/Notice";
import { useAuth } from "./auth/AuthContext";

export default function App() {
  const { notice, clearNotice } = useAuth();

  function RequireAuth({ children }) {
    const { token } = useAuth();
    if (!token) return <Navigate to="/login" replace />;
    return children;
  }

  return (
    <div className="app">
      <NavBar />
      <main className="container">
        {notice ? (
          <Notice type={notice.type}>
            <div className="noticeRow">
              <span>{notice.message}</span>
              <button className="btn btn-ghost" onClick={clearNotice}>
                Fermer
              </button>
            </div>
          </Notice>
        ) : null}
        <Routes>
          <Route path="/" element={<Missions />} />
          <Route path="/missions" element={<Missions />} />
          <Route path="/missions/:id" element={<MissionDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/me"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
