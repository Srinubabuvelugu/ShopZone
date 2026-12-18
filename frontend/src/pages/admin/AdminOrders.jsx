import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge";
import API, { getErrorMessage } from "../../services/api";
import { formatDate, formatPrice } from "../../utils/format";

const statuses = ["ordered", "shipping", "out for delivery", "delivered", "cancelled"];

function AdminOrders() {

    const [orders, setOrders] = useState(null);
    const [status, setStatus] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        API.get("/admin/orders")
            .then((response) => setOrders(response.data.data))
            .catch((err) => setError(getErrorMessage(err)));
    }, []);

    if (error) return <p className="message error">{error}</p>;
    if (!orders) return <p className="muted">Loading orders...</p>;

    const visible = orders.filter((order) => !status || order.status === status);

    return (
        <>
            <h1>Orders</h1>
            <div className="chips">
                {["", ...statuses].map((name) => (
                    <button key={name} className="chip capitalize" aria-pressed={status === name}
                        onClick={() => setStatus(name)}>
                        {name || "All"} ({name ? orders.filter((order) => order.status === name).length : orders.length})
                    </button>
                ))}
            </div>
            {visible.length === 0 ? <p className="muted">No orders here.</p> : (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>Order</th><th>Customer</th><th>Date</th><th>Payment</th><th>Status</th><th className="num">Total</th></tr>
                        </thead>
                        <tbody>
                            {visible.map((order) => (
                                <tr key={order.orderid}>
                                    <td><Link to={`/admin/orders/${order.orderid}`}>Order #{order.orderid}</Link></td>
                                    <td>{order.username}</td>
                                    <td>{formatDate(order.orderedtime)}</td>
                                    <td className="capitalize">{order.payment_method}</td>
                                    <td><StatusBadge status={order.status} /></td>
                                    <td className="num">{formatPrice(order.totalamount)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}

export default AdminOrders;
