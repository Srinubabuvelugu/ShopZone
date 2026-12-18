import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Search, ShoppingBag } from "lucide-react";
import { useShop } from "../context/ShopContext";
import LogoutButton from "./LogoutButton";

// Header and footer around every shop page
function StoreLayout() {

    const navigate = useNavigate();
    const { user, cartCount } = useShop();

    const handleSearch = (e) => {
        e.preventDefault();
        const text = new FormData(e.target).get("q").trim();
        navigate(text ? `/products?q=${encodeURIComponent(text)}` : "/products");
    };

    return (
        <div className="store">
            <header className="store-header">
                <div className="wrap">
                    <Link to="/" className="brand">ShopZone</Link>
                    <form className="search" role="search" onSubmit={handleSearch}>
                        <Search size={18} />
                        <input type="search" name="q" placeholder="Search products" aria-label="Search products" />
                    </form>
                    <nav>
                        <NavLink to="/products">Shop</NavLink>
                        {user && <NavLink to="/orders">My orders</NavLink>}
                        {user?.role === "admin" && <NavLink to="/admin/dashboard">Admin</NavLink>}
                        <NavLink to="/cart" className="cart-link" aria-label={`Cart, ${cartCount} items`}>
                            <ShoppingBag size={20} /> Cart
                            {cartCount > 0 && <span className="count">{cartCount}</span>}
                        </NavLink>
                        {user && <LogoutButton />}
                        {user === null && <Link to="/login" className="btn">Login</Link>}
                    </nav>
                </div>
            </header>

            <main><Outlet /></main>

            <footer className="store-footer">
                <div className="wrap">
                    <div>
                        <span className="brand">ShopZone</span>
                        <p>Shop online and pay the way you like.</p>
                    </div>
                    <nav aria-label="Footer">
                        <Link to="/products">All products</Link>
                        <Link to="/cart">Your cart</Link>
                        <Link to="/orders">Track an order</Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}

export default StoreLayout;
