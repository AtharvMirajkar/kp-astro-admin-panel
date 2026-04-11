import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LoadingScreen from "./LoadingScreen";

/**
 * Wraps protected routes. During the initial silent refresh attempt (loading=true)
 * we show a loading screen rather than immediately redirecting to /login.
 * This prevents a flash of the login page on every page load.
 */
export default function ProtectedRoute() {
  const { admin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!admin)
    return <Navigate to="/login" state={{ from: location }} replace />;

  return <Outlet />;
}
