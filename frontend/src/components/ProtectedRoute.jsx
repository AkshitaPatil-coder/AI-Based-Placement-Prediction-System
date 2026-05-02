import { Navigate } from "react-router-dom";
import { loadAuth } from "../lib/storage.js";

export default function ProtectedRoute({ children }) {
  const auth = loadAuth();
  if (!auth?.token) return <Navigate to="/login" replace />;
  return children;
}

