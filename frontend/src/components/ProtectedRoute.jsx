import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useShop } from "../context/ShopContext";

// allowedRole is optional: without it, any logged in user can open the page
function ProtectedRoute({ allowedRole }) {

    const { user } = useShop();
    const location = useLocation();

    if (user === undefined) {
        return <p className="page muted">Checking authentication...</p>;
    }

    if (!user) {
        // remember this page, login will come back to it
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    if (allowedRole && user.role !== allowedRole) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
