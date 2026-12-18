import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileText, Truck, Wallet } from "lucide-react";
import ProductCard from "../../components/ProductCard";
import ProductImage from "../../components/ProductImage";
import API, { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

function UserHome() {

    const [products, setProducts] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        API.get("/products")
            .then((response) => setProducts(response.data.data))
            .catch((err) => setError(getErrorMessage(err)));
    }, []);

    if (error) return <p className="wrap page message error">{error}</p>;
    if (!products) return <p className="wrap page muted">Loading...</p>;

    const newest = [...products].sort((a, b) => b.productid - a.productid);
    const featured = newest.find((product) => product.stock > 0);

    // one tile per category, with the photo of its newest product
    const categories = [...new Set(newest.map((product) => product.category))].map((name) => {
        const items = newest.filter((product) => product.category === name);
        return { name, count: items.length, filename: items[0].filename };
    });

    return (
        <>
            <section className="hero">
                <div className="wrap">
                    <div className="hero-text">
                        <h1>Good things, brought to your door.</h1>
                        <p>Pick what you like, pay online or in cash when it arrives, and follow your order all the way home.</p>
                        <Link to="/products" className="btn btn-sun">Shop all products <ArrowRight size={18} /></Link>
                    </div>
                    {featured && (
                        <Link to={`/products/${featured.productid}`} className="hero-product">
                            <ProductImage filename={featured.filename} />
                            <span className="hero-tag">
                                <strong>{featured.productname}</strong>
                                <span>{formatPrice(featured.price)}</span>
                            </span>
                        </Link>
                    )}
                </div>
            </section>

            <div className="wrap page">
                {categories.length > 1 && (
                    <section>
                        <h2 className="section-title">Shop by category</h2>
                        <div className="category-grid">
                            {categories.map((category) => (
                                <Link key={category.name} to={`/products?category=${encodeURIComponent(category.name)}`}>
                                    <ProductImage filename={category.filename} />
                                    <strong>{category.name}</strong>
                                    <span className="muted">
                                        {category.count} {category.count === 1 ? "product" : "products"}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                <section>
                    <div className="page-head">
                        <h2 className="section-title">New in the shop</h2>
                        <Link to="/products">See all</Link>
                    </div>
                    {newest.length === 0 && <p className="muted">Products are coming soon.</p>}
                    <div className="product-grid">
                        {newest.slice(0, 8).map((product) => (
                            <ProductCard key={product.productid} product={product} />
                        ))}
                    </div>
                </section>

                <section className="promises">
                    <div><Wallet /><div><h3>Pay your way</h3><p>Pay online, or in cash at your door.</p></div></div>
                    <div><Truck /><div><h3>Follow your order</h3><p>See each step from packing to delivery.</p></div></div>
                    <div><FileText /><div><h3>Invoice for every order</h3><p>Download the PDF from My orders.</p></div></div>
                </section>
            </div>
        </>
    );
}

export default UserHome;
