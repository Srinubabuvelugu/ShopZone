import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IndianRupee, Package, ReceiptText, Users } from "lucide-react";
import ProductImage from "../../components/ProductImage";
import StatusBadge from "../../components/StatusBadge";
import API, { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

function AdminDashboard() {

    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([API.get("/admin/stats"), API.get("/admin/orders"), API.get("/admin/products")])
            .then(([stats, orders, products]) => setData({
                stats: stats.data.data,
                orders: orders.data.data.slice(0, 6),
                lowStock: products.data.data
                    .filter((product) => product.stock <= 5)
                    .sort((a, b) => a.stock - b.stock)
                    .slice(0, 6)
            }))
            .catch((err) => setError(getErrorMessage(err)));
    }, []);

    if (error) return <p className="message error">{error}</p>;
    if (!data) return <p className="muted">Loading dashboard...</p>;

    const { stats, orders, lowStock } = data;

    return (
        <>
            <h1>Dashboard</h1>
            <div className="stats">
                <div className="card main-stat"><IndianRupee /><span>Order value, without cancelled</span><strong>{formatPrice(stats.total_amount)}</strong></div>
                <Link to="/admin/orders" className="card"><ReceiptText /><span>Orders</span><strong>{stats.total_orders}</strong></Link>
                <Link to="/admin/products" className="card"><Package /><span>Products</span><strong>{stats.total_products}</strong></Link>
                <Link to="/admin/users" className="card"><Users /><span>Customers</span><strong>{stats.total_users}</strong></Link>
            </div>

            <div className="split">
                <section className="card">
                    <div className="page-head"><h2>Latest orders</h2><Link to="/admin/orders">See all</Link></div>
                    {orders.length === 0 && <p className="muted">No orders yet.</p>}
                    <ul className="item-list">
                        {orders.map((order) => (
                            <li key={order.orderid}>
                                <div>
                                    <Link to={`/admin/orders/${order.orderid}`}><strong>Order #{order.orderid}</strong></Link>
                                    <span className="muted">{order.username}</span>
                                </div>
                                <StatusBadge status={order.status} />
                                <strong>{formatPrice(order.totalamount)}</strong>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="card">
                    <div className="page-head"><h2>Low stock</h2><Link to="/admin/products">Manage</Link></div>
                    {lowStock.length === 0 && <p className="muted">Every product has more than 5 in stock.</p>}
                    <ul className="item-list">
                        {lowStock.map((product) => (
                            <li key={product.productid}>
                                <ProductImage filename={product.filename} />
                                <div><strong>{product.productname}</strong></div>
                                <span className="stock-note">{product.stock} left</span>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </>
    );
}

export default AdminDashboard;
