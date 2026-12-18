import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import InvoiceButton from "../../components/InvoiceButton";
import OrderView from "../../components/OrderView";
import API, { getErrorMessage } from "../../services/api";

const statuses = ["ordered", "shipping", "out for delivery", "delivered", "cancelled"];

function AdminOrderDetails() {

    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const loadOrder = useCallback(() =>
        API.get(`/admin/orders/${id}`)
            .then((response) => setOrder(response.data.data))
            .catch((err) => setError(getErrorMessage(err))),
    [id]);

    useEffect(() => {
        loadOrder();
    }, [loadOrder]);

    const handleStatus = async (e) => {
        e.preventDefault();
        const status = new FormData(e.target).get("status");
        setError("");
        setMessage("");

        if ((status === "cancelled" || status === "delivered") &&
            !window.confirm(`Mark this order as ${status}? This can not be changed later.`)) {
            return;
        }
        try {
            await API.patch(`/admin/orders/${id}/status`, { status });
            await loadOrder();
            setMessage("Order status updated");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    if (!order) {
        return error
            ? <p className="message error">{error}</p>
            : <p className="muted">Loading order...</p>;
    }

    const closed = order.status === "delivered" || order.status === "cancelled";

    return (
        <>
            <Link to="/admin/orders" className="back"><ArrowLeft size={18} /> All orders</Link>
            <div className="page-head">
                <div>
                    <h1>Order #{order.orderid}</h1>
                    <p className="muted">{order.username} ({order.email})</p>
                </div>
                <InvoiceButton orderid={order.orderid} />
            </div>
            {error && <p className="message error" role="alert">{error}</p>}
            {message && <p className="message success" role="status">{message}</p>}

            {!closed && (
                <form className="status-form" onSubmit={handleStatus}>
                    <label>
                        Order status
                        <select name="status" key={order.status} defaultValue={order.status}>
                            {statuses.map((status) => <option key={status}>{status}</option>)}
                        </select>
                    </label>
                    <button>Update status</button>
                </form>
            )}
            <OrderView order={order} />
        </>
    );
}

export default AdminOrderDetails;
