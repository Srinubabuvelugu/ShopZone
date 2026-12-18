import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import ProductImage from "../../components/ProductImage";
import { useShop } from "../../context/ShopContext";
import API, { getErrorMessage } from "../../services/api";
import { fetchCart } from "../../services/cart";
import { formatPrice } from "../../utils/format";

function Cart() {

    const { refreshCart } = useShop();
    const [cart, setCart] = useState(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        fetchCart()
            .then(setCart)
            .catch((err) => setError(getErrorMessage(err)));
    }, []);

    // Run one cart change, then load the new cart and total from the server
    const changeCart = async (request) => {
        setBusy(true);
        setError("");
        try {
            await request();
            setCart(await fetchCart());
            refreshCart();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    const updateQuantity = (item, quantity) =>
        changeCart(() => API.patch(`/cart/${item.cartid}`, { quantity }));

    const removeItem = (item) =>
        changeCart(() => API.delete(`/cart/${item.cartid}`));

    if (!cart) {
        return (
            <div className="wrap page">
                {error ? <p className="message error">{error}</p> : <p className="muted">Loading cart...</p>}
            </div>
        );
    }

    if (cart.items.length === 0) {
        return (
            <div className="wrap page empty">
                <ShoppingBag size={40} />
                <h1>Your cart is empty</h1>
                <p className="muted">Add something you like and it will show up here.</p>
                <Link className="btn" to="/products">Browse products</Link>
            </div>
        );
    }

    const overStock = cart.items.some((item) => item.quantity > item.stock);

    return (
        <div className="wrap page">
            <h1>Your cart</h1>
            {error && <p className="message error" role="alert">{error}</p>}

            <div className="split">
                <ul className="item-list card">
                    {cart.items.map((item) => (
                        <li key={item.cartid} className="cart-item">
                            <ProductImage filename={item.filename} />
                            <div>
                                <Link to={`/products/${item.productid}`}><strong>{item.productname}</strong></Link>
                                <span className="muted">{formatPrice(item.price)} each</span>
                                {item.quantity > item.stock && (
                                    <span className="danger">Only {item.stock} in stock</span>
                                )}
                                <div className="cart-controls">
                                    <div className="stepper">
                                        <button aria-label={`Decrease ${item.productname}`}
                                            disabled={busy || item.quantity <= 1}
                                            onClick={() => updateQuantity(item, item.quantity - 1)}><Minus size={16} /></button>
                                        <span>{item.quantity}</span>
                                        <button aria-label={`Increase ${item.productname}`}
                                            disabled={busy || item.quantity >= item.stock}
                                            onClick={() => updateQuantity(item, item.quantity + 1)}><Plus size={16} /></button>
                                    </div>
                                    <button className="btn-text" disabled={busy} onClick={() => removeItem(item)}>
                                        <Trash2 size={16} /> Remove
                                    </button>
                                </div>
                            </div>
                            <strong>{formatPrice(item.subtotal)}</strong>
                        </li>
                    ))}
                </ul>

                <section className="card sticky">
                    <h2>Order summary</h2>
                    <p className="total-row"><span>Total</span><strong>{formatPrice(cart.total)}</strong></p>
                    {overStock
                        ? <p className="danger">Reduce or remove items that are low in stock to continue.</p>
                        : <Link className="btn btn-block" to="/checkout">Go to checkout</Link>}
                    <Link to="/products" className="center">Continue shopping</Link>
                </section>
            </div>
        </div>
    );
}

export default Cart;
