import { Link, NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Package, ReceiptText, Store, Users } from "lucide-react";
import { useShop } from "../context/ShopContext";
import LogoutButton from "./LogoutButton";

function AdminLayout() {

    const { user } = useShop();

    return (
        <div className="admin">
            <aside className="sidebar">
                <Link to="/admin/dashboard" className="brand">ShopZone</Link>
                <nav>
                    <NavLink to="/admin/dashboard"><LayoutDashboard size={18} /> Dashboard</NavLink>
                    <NavLink to="/admin/products"><Package size={18} /> Products</NavLink>
                    <NavLink to="/admin/orders"><ReceiptText size={18} /> Orders</NavLink>
                    <NavLink to="/admin/users"><Users size={18} /> Users</NavLink>
                    <NavLink to="/" end><Store size={18} /> View shop</NavLink>
                </nav>
                <div className="sidebar-user">
                    <span>{user.username}</span>
                    <LogoutButton />
                </div>
            </aside>
            <main className="admin-main"><Outlet /></main>
        </div>
    );
}

export default AdminLayout;
