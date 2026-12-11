
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute({ allowedRoles = [] }) {
    const token = localStorage.getItem("access");
    const role = localStorage.getItem("role");

    if (!token || !role) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(role)) {
        if (role === "SystemAdmin") {
            return <Navigate to="/admin" replace />;
        }

        if (role === "Member") {
            return <Navigate to="/member/dashboard" replace />;
        }

        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
