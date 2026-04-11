import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LoadingScreen from "./LoadingScreen";

/**
 * Redirects authenticated users away from public-only pages (login, register).
 * Waits for the silent refresh check to complete before deciding.
 */
export default function PublicRoute() {
  const { admin, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (admin) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}
