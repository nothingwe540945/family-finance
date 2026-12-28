import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthProvider";

export function ProtectedRoute() {
  const { status } = useAuth();

  if (status === "loading") {
    return <p>Проверка...</p>;
  }

  if (status === "guest") {
    return <Navigate to="/login" replace />;
  }

  if (status === "authenticated") {
    return <Outlet />;
  }
}

export function GuestRoute() {
  const { status } = useAuth();

  if (status === "loading") {
    return <p>Загрузка...</p>;
  }

  if (status === "authenticated") {
    return <Navigate to="/" replace />;
  }

  if (status === "guest") {
    return <Outlet />;
  }
}
