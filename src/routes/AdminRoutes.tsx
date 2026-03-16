import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";

export default function AdminRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <div style={{ padding: 24 }}>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const isAdmin = user.roles?.includes("admin");
  if (!isAdmin) return <Navigate to="/" replace />;

  return <Outlet />;
}   