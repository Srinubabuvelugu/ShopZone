import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, CircleCheck } from "lucide-react";
import InvoiceButton from "../../components/InvoiceButton";
import OrderView from "../../components/OrderView";
import API, { getErrorMessage } from "../../services/api";

function OrderDetails() {

    const { id } = useParams();
    const placed = useLocation().state?.placed;
    const [order, setOrder] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        API.get(`/orders/${id}`)
            .then((response) => setOrder(response.data.data))
            .catch((err) => setError(getErrorMessage(err)));
    }, [id]);

    if (error) return <p className="wrap page message error">{error}</p>;
    if (!order) return <p className="wrap page muted">Loading order...</p>;

    return (
        <div className="wrap page">
            <Link to="/orders" className="back"><ArrowLeft size={18} /> My orders</Link>
            {placed && (
                <p className="message success" role="status">
                    <CircleCheck size={20} /> Thank you! Your order is placed.
                </p>
            )}
            <div className="page-head">
                <h1>Order #{order.orderid}</h1>
                <InvoiceButton orderid={order.orderid} />
            </div>
            <OrderView order={order} />
        </div>
    );
}

export default OrderDetails;
