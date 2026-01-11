import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api";
import { clearToken, getToken } from "../authStore";

let cachedToken = null;
let cachedValid = false;
let cachedPromise = null;

export default function PrivateRoute({ children }) {
  const token = getToken();
  const [status, setStatus] = useState(token ? "checking" : "missing");

  useEffect(() => {
    let active = true;

    if (!token) {
      setStatus("missing");
      return;
    }

    if (token === cachedToken && cachedValid) {
      setStatus("valid");
      return;
    }

    const promise =
      token === cachedToken && cachedPromise
        ? cachedPromise
        : api
            .get("/me")
            .then(() => true)
            .catch((error) => {
              if (error?.response?.status === 401) {
                return false;
              }
              return false;
            });

    cachedToken = token;
    cachedPromise = promise;

    promise.then((isValid) => {
      if (!active) return;
      if (!isValid) {
        cachedValid = false;
        clearToken();
        setStatus("invalid");
        return;
      }
      cachedValid = true;
      setStatus("valid");
    });

    return () => {
      active = false;
    };
  }, [token]);

  if (!token || status === "missing" || status === "invalid") {
    return <Navigate to="/login" replace />;
  }

  if (status === "checking") {
    return (
      <div className="card">
        <p className="muted">Chargement...</p>
      </div>
    );
  }

  return children;
}
