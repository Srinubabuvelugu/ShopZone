import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API, { getErrorMessage } from "../services/api";

function Register() {

    const navigate = useNavigate();
    const from = useLocation().state?.from;

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        phone: "",
        password: "",
        confirm_password: ""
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

        if (formData.password !== formData.confirm_password) {
            setMessage("Passwords do not match");
            return;
        }

        setLoading(true);
        try {
            await API.post("/register", formData);
            navigate("/login", { state: { message: "Account created. Please login.", from } });
        } catch (error) {
            setMessage(getErrorMessage(error));
            setLoading(false);
        }
    };

    return (
        <main className="auth-page">
            <form onSubmit={handleSubmit} className="form">
                <Link to="/" className="brand">ShopZone</Link>
                <h1>Create your account</h1>

                {message && <p className="message error" role="alert">{message}</p>}

                <label>
                    Name
                    <input name="username" maxLength="50" autoComplete="name"
                        value={formData.username} onChange={handleChange} required />
                </label>
                <label>
                    Email
                    <input type="email" name="email" maxLength="100" autoComplete="email"
                        value={formData.email} onChange={handleChange} required />
                </label>
                <label>
                    Phone
                    <input type="tel" name="phone" pattern="[0-9]{10}" title="10 digit phone number"
                        autoComplete="tel-national"
                        value={formData.phone} onChange={handleChange} required />
                </label>
                {/* bcrypt accepts at most 72 characters */}
                <label>
                    Password
                    <input type="password" name="password" minLength="6" maxLength="72"
                        autoComplete="new-password"
                        value={formData.password} onChange={handleChange} required />
                </label>
                <label>
                    Confirm password
                    <input type="password" name="confirm_password" maxLength="72"
                        autoComplete="new-password"
                        value={formData.confirm_password} onChange={handleChange} required />
                </label>

                <button type="submit" disabled={loading}>
                    {loading ? "Creating account..." : "Create account"}
                </button>
                <p className="muted">Already registered? <Link to="/login" state={{ from }}>Login</Link></p>
            </form>
        </main>
    );
}

export default Register;
