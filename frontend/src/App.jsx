import { Navigate, Routes, Route, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "./App.css";
import NavBar from "./NavBar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Missions from "./pages/Missions";
import MissionDetail from "./pages/MissionDetail";
import Profile from "./pages/Profile";
import Company from "./pages/Company";
import MyDashboard from "./pages/MyDashboard";
import Settings from "./pages/Settings";
import AccountSettings from "./pages/AccountSettings";
import PublicFreelance from "./pages/PublicFreelance";
import PublicCompany from "./pages/PublicCompany";
import Contact from "./pages/Contact";
import PrivateRoute from "./routes/PrivateRoute";
import PublicOnlyRoute from "./routes/PublicOnlyRoute";
import { isAuthenticated } from "./authStore";
import { getMe } from "./api";

export default function App() {
  const [backendDown, setBackendDown] = useState(false);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => {
        if (!res.ok) throw new Error("health fail");
        setBackendDown(false);
      })
      .catch(() => setBackendDown(true));
  }, []);

  function HomeRedirect() {
    return isAuthenticated() ? (
      <Navigate to="/missions" replace />
    ) : (
      <Navigate to="/login" replace />
    );
  }

  function MeRedirect() {
    const navigate = useNavigate();

    useEffect(() => {
      let active = true;

      getMe()
        .then((user) => {
          if (!active) return;
          if (user.role === "COMPANY") {
            navigate("/company", { replace: true });
          } else {
            navigate("/profile", { replace: true });
          }
        })
        .catch(() => {
          if (!active) return;
          navigate("/login", { replace: true });
        });

      return () => {
        active = false;
      };
    }, [navigate]);

    return (
      <div className="card">
        <p className="muted">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <NavBar />
      <main className="container">
        {backendDown ? (
          <div className="card" style={{ marginBottom: 12 }}>
            <p className="muted">Backend indisponible. Veuillez reessayer plus tard.</p>
          </div>
        ) : null}
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route
            path="/missions"
            element={
              <PrivateRoute>
                <Missions />
              </PrivateRoute>
            }
          />
          <Route
            path="/missions/:id"
            element={
              <PrivateRoute>
                <MissionDetail />
              </PrivateRoute>
            }
          />
          <Route path="/freelances/:id" element={<PublicFreelance />} />
          <Route path="/companies/:id" element={<PublicCompany />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <MyDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/company"
            element={
              <PrivateRoute>
                <Company />
              </PrivateRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <Login />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <Register />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/me"
            element={
              <PrivateRoute>
                <MeRedirect />
              </PrivateRoute>
            }
          />
          <Route
            path="/settings"
            element={<Navigate to="/settings/profile" replace />}
          />
          <Route
            path="/settings/profile"
            element={
              <PrivateRoute>
                <Settings />
              </PrivateRoute>
            }
          />
          <Route
            path="/settings/account"
            element={
              <PrivateRoute>
                <AccountSettings />
              </PrivateRoute>
            }
          />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </main>
    </div>
  );
}
