import { LogOut } from "lucide-react";
import { useShop } from "../context/ShopContext";
import API, { getErrorMessage } from "../services/api";

function LogoutButton() {

    const { showToast } = useShop();

    const handleLogout = async () => {
        try {
            await API.post("/logout");
            window.location.assign("/");
        } catch (err) {
            showToast(getErrorMessage(err));
        }
    };

    return (
        <button className="btn-light" onClick={handleLogout}>
            <LogOut size={18} /> Logout
        </button>
    );
}

export default LogoutButton;
