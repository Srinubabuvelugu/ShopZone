import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Banknote, CreditCard } from "lucide-react";
import ProductImage from "../../components/ProductImage";
import { useShop } from "../../context/ShopContext";
import API, { getErrorMessage } from "../../services/api";
import { fetchCart } from "../../services/cart";
import { formatPrice } from "../../utils/format";
import { loadRazorpay } from "../../utils/razorpay";

const addressFields = [
    { name: "customername", label: "Full name" },
    { name: "phone", label: "Phone", pattern: "[0-9]{10}", title: "10 digit phone number" },
    { name: "hno", label: "House no. and street" },
    { name: "landmark", label: "Landmark" },
    { name: "city", label: "City or village" },
    { name: "mandal", label: "Mandal" },
    { name: "district", label: "District" },
    { name: "state", label: "State" },
    { name: "pincode", label: "Pincode", pattern: "[0-9]{6}", title: "6 digit pincode" }
];

const emptyAddress = Object.fromEntries(addressFields.map((field) => [field.name, ""]));

function Checkout() {

    const navigate = useNavigate();
    const { refreshCart } = useShop();

    const [cart, setCart] = useState(null);
    // { online, test_mode }
    const [methods, setMethods] = useState(null);
    const [address, setAddress] = useState(emptyAddress);
    const [paymentMethod, setPaymentMethod] = useState("cash");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        Promise.all([fetchCart(), API.get("/checkout/payment-methods")])
            .then(([cartData, response]) => {
                setCart(cartData);
                setMethods(response.data.data);
            })
            .catch((err) => setError(getErrorMessage(err)));
    }, []);

    const handleChange = (e) => {
        setAddress({ ...address, [e.target.name]: e.target.value });
    };

    const orderPlaced = (response) => {
        refreshCart();
        navigate(`/orders/${response.data.data.orderid}`, {
            replace: true,
            state: { placed: true }
        });
    };

    const handleFailure = (err) => {
        setError(getErrorMessage(err));
        setLoading(false);
    };

    const payOnline = async () => {
        await loadRazorpay();
        const response = await API.post("/checkout/online/create", address);
        const { key, order_id, amount } = response.data.data;

        const popup = new window.Razorpay({
            key,
            order_id,
            amount,
            currency: "INR",
            name: "ShopZone",
            description: "Order payment",
            theme: { color: "#0b6b4f" },
            prefill: { name: address.customername, contact: address.phone },
            // called by Razorpay after a successful payment
            handler: (payment) => {
                API.post("/checkout/online/verify", payment)
                    .then(orderPlaced)
                    .catch(handleFailure);
            },
            modal: {
                ondismiss: () => {
                    setError("Payment was cancelled");
                    setLoading(false);
                }
            }
        });
        popup.open();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            if (paymentMethod === "online") {
                await payOnline();
            } else {
                orderPlaced(await API.post("/checkout/cash", address));
            }
        } catch (err) {
            handleFailure(err);
        }
    };

    if (!cart) {
        return (
            <div className="wrap page">
                {error ? <p className="message error">{error}</p> : <p className="muted">Loading checkout...</p>}
            </div>
        );
    }

    if (cart.items.length === 0) {
        return (
            <div className="wrap page empty">
                <h1>Your cart is empty</h1>
                <Link className="btn" to="/products">Browse products</Link>
            </div>
        );
    }

    const online = paymentMethod === "online";

    return (
        <div className="wrap page">
            <h1>Checkout</h1>
            <form className="split" onSubmit={handleSubmit}>
                <div className="stack">
                    <section className="card">
                        <h2>Delivery address</h2>
                        <div className="form-grid">
                            {addressFields.map(({ name, label, ...rules }) => (
                                <label key={name}>
                                    {label}
                                    <input name={name} value={address[name]} onChange={handleChange}
                                        required {...rules} />
                                </label>
                            ))}
                        </div>
                    </section>

                    <fieldset className="card">
                        <legend>Payment method</legend>
                        <div className="pay-options">
                            <label className="pay-option">
                                <input type="radio" name="payment" checked={!online}
                                    onChange={() => setPaymentMethod("cash")} />
                                <Banknote />
                                <span><strong>Cash on delivery</strong><span className="muted">Pay when it arrives</span></span>
                            </label>
                            <label className="pay-option">
                                <input type="radio" name="payment" checked={online}
                                    disabled={!methods.online}
                                    onChange={() => setPaymentMethod("online")} />
                                <CreditCard />
                                <span>
                                    <strong>Pay online</strong>
                                    <span className="muted">
                                        {methods.online ? "UPI, card or net banking with Razorpay" : "Not available right now"}
                                    </span>
                                </span>
                            </label>
                        </div>

                        {online && methods.test_mode && (
                            <div className="test-box">
                                <strong>Razorpay test mode: no real money is taken</strong>
                                <dl>
                                    <dt>UPI that succeeds</dt><dd>success@razorpay</dd>
                                    <dt>UPI that fails</dt><dd>failure@razorpay</dd>
                                    <dt>Visa card</dt><dd>4100 2800 0000 1007</dd>
                                </dl>
                                <p>For the card, use any future expiry date, any CVV and any OTP of 4 to 10 digits.</p>
                            </div>
                        )}
                    </fieldset>
                </div>

                <section className="card sticky">
                    <h2>Order summary</h2>
                    <ul className="item-list">
                        {cart.items.map((item) => (
                            <li key={item.cartid}>
                                <ProductImage filename={item.filename} />
                                <div>
                                    <strong>{item.productname}</strong>
                                    <span className="muted">Quantity {item.quantity}</span>
                                </div>
                                <span>{formatPrice(item.subtotal)}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="total-row"><span>Total</span><strong>{formatPrice(cart.total)}</strong></p>

                    {error && <p className="message error" role="alert">{error}</p>}
                    <button className="btn-block" disabled={loading}>
                        {loading ? "Please wait..." : online ? `Pay ${formatPrice(cart.total)}` : "Place order"}
                    </button>
                </section>
            </form>
        </div>
    );
}

export default Checkout;
