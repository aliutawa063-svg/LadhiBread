import { useEffect } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";

function AdminProtectedRoute() {
  const navigate = useNavigate();

  const token = localStorage.getItem("ladhibread_admin_token");

  useEffect(() => {
    function handleSessionExpired() {
      navigate("/admin/login", { replace: true });
    }

    window.addEventListener(
      "adminSessionExpired",
      handleSessionExpired
    );

    return () => {
      window.removeEventListener(
        "adminSessionExpired",
        handleSessionExpired
      );
    };
  }, [navigate]);

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

export default AdminProtectedRoute;