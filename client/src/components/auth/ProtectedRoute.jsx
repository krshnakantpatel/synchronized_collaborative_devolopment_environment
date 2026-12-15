import { Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";

export default function ProtectedRoute() {
    const { isAuthenticated, isInitializing } = useSelector(
        (state) => state.auth
    );

    if (isInitializing) {
        return <div>Checking authentication...</div>;
    }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}