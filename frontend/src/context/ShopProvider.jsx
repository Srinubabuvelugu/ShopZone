import { useCallback, useEffect, useRef, useState } from "react";
import API from "../services/api";
import { ShopContext } from "./ShopContext";

// Data needed by many pages: logged in user, number of cart items, small popup message
function ShopProvider({ children }) {

    // undefined = still checking, null = not logged in
    const [user, setUser] = useState(undefined);
    const [cartCount, setCartCount] = useState(0);
    const [toast, setToast] = useState("");
    const timer = useRef(null);

    useEffect(() => {
        API.get("/auth/me")
            .then((response) => setUser(response.data))
            .catch(() => setUser(null));
    }, []);

    const refreshCart = useCallback(() =>
        API.get("/cart")
            .then((response) => setCartCount(response.data.data.length))
            .catch(() => setCartCount(0)),
    []);

    useEffect(() => {
        if (user) refreshCart();
    }, [user, refreshCart]);

    const showToast = useCallback((message) => {
        clearTimeout(timer.current);
        setToast(message);
        timer.current = setTimeout(() => setToast(""), 3500);
    }, []);

    return (
        <ShopContext value={{ user, setUser, cartCount, refreshCart, showToast }}>
            {children}
            <div className="toast-area" role="status">
                {toast && <p className="toast">{toast}</p>}
            </div>
        </ShopContext>
    );
}

export default ShopProvider;
