import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api";
import Alert from "../components/Alert";
import { clearToken, getToken } from "../authStore";

let cachedToken = null;
let cachedValid = false;
let cachedPromise = null;

export default function PrivateRoute({ children }) {
  const token = getToken();
  const [status, setStatus] = useState(token ? "checking" : "missing");
  const [warning, setWarning] = useState("");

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
            .then(() => "valid")
            .catch((error) => {
              if (error?.response?.status === 401) {
                return "invalid";
              }
              return "degraded";
            });

    cachedToken = token;
    cachedPromise = promise;

    promise.then((result) => {
      if (!active) return;
      if (result === "invalid") {
        cachedValid = false;
        clearToken();
        setStatus("invalid");
        return;
      }
      if (result === "degraded") {
        cachedValid = false;
        setWarning("Serveur temporairement indisponible.");
        setStatus("degraded");
        return;
      }
      cachedValid = true;
      setWarning("");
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

  return (
    <>
      {status === "degraded" ? <Alert type="info">{warning}</Alert> : null}
      {children}
    </>
  );
}
