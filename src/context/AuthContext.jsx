import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { authAPI, tokenStore } from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // ── Bootstrap: on mount, try a silent refresh ─────────────────────────────
  // We no longer check localStorage — the HttpOnly cookie does the job.
  // If the refresh succeeds we get a fresh access token and fetch the profile.
  // If it fails (cookie expired / first visit) we just show the login screen.
  useEffect(() => {
    const restore = async () => {
      try {
        const { data } = await authAPI.refresh();
        tokenStore.set(data.data.accessToken);
        const profileRes = await authAPI.getProfile();
        setAdmin(profileRes.data.data);
      } catch {
        // No valid session — show login
        tokenStore.clear();
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    // accessToken comes in the response body — store in memory only
    tokenStore.set(data.data.accessToken);
    // refreshToken is an HttpOnly cookie — browser handles it automatically
    setAdmin(data.data.admin);
    return data;
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      // Tell the server to clear the HttpOnly cookie
      await authAPI.logout();
    } catch {
      // Even if the request fails, clear client state
    } finally {
      tokenStore.clear();
      setAdmin(null);
    }
  }, []);

  // ── Update local admin state (after profile edits, permission changes) ────
  const updateAdmin = useCallback((updatedAdmin) => {
    setAdmin((prev) => ({ ...prev, ...updatedAdmin }));
  }, []);

  const isSuperAdmin = admin?.role === "superadmin";
  const hasPermission = (perm) => isSuperAdmin || !!admin?.permissions?.[perm];

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading,
        login,
        logout,
        updateAdmin,
        isSuperAdmin,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
