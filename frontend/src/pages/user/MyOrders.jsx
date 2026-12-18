import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ReceiptText } from "lucide-react";
import InvoiceButton from "../../components/InvoiceButton";
import StatusBadge from "../../components/StatusBadge";
import API, { getErrorMessage } from "../../services/api";
import { formatDate, formatPrice } from "../../utils/format";

function MyOrders() {

    const [orders, setOrders] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        API.get("/orders")
            .then((response) => setOrders(response.data.data))
            .catch((err) => setError(getErrorMessage(err)));
    }, []);

    if (error) return <p className="wrap page message error">{error}</p>;
    if (!orders) return <p className="wrap page muted">Loading orders...</p>;

    if (orders.length === 0) {
        return (
            <div className="wrap page empty">
                <ReceiptText size={40} />
                <h1>No orders yet</h1>
                <p className="muted">Your orders and invoices will be here.</p>
                <Link className="btn" to="/products">Browse products</Link>
            </div>
        );
    }

    return (
        <div className="wrap page">
            <h1>My orders</h1>
            <ul className="order-list">
                {orders.map((order) => (
                    <li key={order.orderid} className="card">
                        <div>
                            <Link to={`/orders/${order.orderid}`}><strong>Order #{order.orderid}</strong></Link>
                            <span className="muted">
                                {formatDate(order.orderedtime)}, {order.itemscount} {order.itemscount === 1 ? "item" : "items"}
                            </span>
                        </div>
                        <StatusBadge status={order.status} />
                        <strong>{formatPrice(order.totalamount)}</strong>
                        <div className="order-actions">
                            <InvoiceButton orderid={order.orderid} />
                            <Link className="btn" to={`/orders/${order.orderid}`}>View order</Link>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default MyOrders;
