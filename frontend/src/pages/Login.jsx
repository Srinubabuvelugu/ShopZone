import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useShop } from "../context/ShopContext";
import API, { getErrorMessage } from "../services/api";

function Login() {

    const { user, setUser } = useShop();
    // message: sent by the register page, from: page that asked for login
    const { message: success, from } = useLocation().state || {};

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await API.post("/login", formData);
            setUser(response.data);
        } catch (error) {
            setMessage(getErrorMessage(error));
            setLoading(false);
        }
    };

    if (user) {
        return <Navigate to={from || (user.role === "admin" ? "/admin/dashboard" : "/")} replace />;
    }

    return (
        <main className="auth-page">
            <form onSubmit={handleSubmit} className="form">
                <Link to="/" className="brand">ShopZone</Link>
                <h1>Welcome back</h1>

                {success && !message && <p className="message success">{success}</p>}
                {message && <p className="message error" role="alert">{message}</p>}

                <label>
                    Email
                    <input type="email" name="email" autoComplete="email"
                        value={formData.email} onChange={handleChange} required />
                </label>
                <label>
                    Password
                    <input type="password" name="password" autoComplete="current-password"
                        value={formData.password} onChange={handleChange} required />
                </label>

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>
                <p className="muted">New here? <Link to="/register" state={{ from }}>Create an account</Link></p>
            </form>
        </main>
    );
}

export default Login;
