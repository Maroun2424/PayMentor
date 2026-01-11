import { Navigate } from "react-router-dom";
import { isAuthenticated } from "../authStore";

export default function PublicOnlyRoute({ children }) {
  if (isAuthenticated()) {
    return <Navigate to="/missions" replace />;
  }
  return children;
}
