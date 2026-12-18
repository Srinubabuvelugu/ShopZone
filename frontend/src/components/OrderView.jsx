import { Check, X } from "lucide-react";
import { formatDate, formatPrice } from "../utils/format";
import ProductImage from "./ProductImage";

const steps = ["ordered", "shipping", "out for delivery", "delivered"];

function paymentText(order) {
    if (order.payment_method === "online") return "Paid online";
    if (order.payment_status === "success") return "Cash on delivery, paid";
    return "Cash on delivery";
}

// Order details, used by both the user and the admin order pages
function OrderView({ order }) {

    const current = steps.indexOf(order.status);

    return (
        <>
            {order.status === "cancelled" ? (
                <p className="message error"><X size={18} /> This order was cancelled.</p>
            ) : (
                <ol className="tracker card">
                    {steps.map((step, index) => (
                        <li key={step} className={index <= current ? "done" : ""}
                            aria-current={index === current ? "step" : undefined}>
                            <span className="dot">{index <= current && <Check size={16} />}</span>
                            {step}
                        </li>
                    ))}
                </ol>
            )}

            <div className="split">
                <section className="card">
                    <h2>Items</h2>
                    <ul className="item-list">
                        {order.items.map((item) => (
                            <li key={item.productid}>
                                <ProductImage filename={item.filename} />
                                <div>
                                    <strong>{item.productname}</strong>
                                    <span className="muted">{formatPrice(item.price)} × {item.quantity}</span>
                                </div>
                                <strong>{formatPrice(item.subtotal)}</strong>
                            </li>
                        ))}
                    </ul>
                    <p className="total-row"><span>Total</span><strong>{formatPrice(order.totalamount)}</strong></p>
                </section>

                <section className="card">
                    <h2>Details</h2>
                    <dl className="details">
                        <dt>Ordered on</dt><dd>{formatDate(order.orderedtime)}</dd>
                        {order.delivered_date && <><dt>Delivered on</dt><dd>{formatDate(order.delivered_date)}</dd></>}
                        <dt>Payment</dt><dd>{paymentText(order)}</dd>
                        <dt>Delivery address</dt><dd>{order.address || "-"}</dd>
                    </dl>
                </section>
            </div>
        </>
    );
}

export default OrderView;
