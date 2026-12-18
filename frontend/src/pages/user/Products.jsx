import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ProductCard from "../../components/ProductCard";
import API, { getErrorMessage } from "../../services/api";

const sorters = {
    newest: (a, b) => b.productid - a.productid,
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price
};

function Products() {

    // filters are kept in the URL: /products?q=apple&category=Fruits&sort=low
    const [params, setParams] = useSearchParams();
    const search = params.get("q") || "";
    const category = params.get("category") || "";
    const sort = sorters[params.get("sort")] ? params.get("sort") : "newest";

    const [products, setProducts] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        API.get("/products")
            .then((response) => setProducts(response.data.data))
            .catch((err) => setError(getErrorMessage(err)));
    }, []);

    const setFilter = (name, value) => {
        const next = new URLSearchParams(params);
        if (value) next.set(name, value);
        else next.delete(name);
        setParams(next);
    };

    if (error) return <p className="wrap page message error">{error}</p>;
    if (!products) return <p className="wrap page muted">Loading products...</p>;

    const categories = [...new Set(products.map((product) => product.category))].sort();
    const visible = products
        .filter((product) =>
            `${product.productname} ${product.category}`.toLowerCase().includes(search.toLowerCase()) &&
            (!category || product.category === category))
        .sort(sorters[sort]);

    return (
        <div className="wrap page">
            <div className="page-head">
                <h1>{search ? `Results for “${search}”` : category || "All products"}</h1>
                <label className="inline">
                    Sort by
                    <select value={sort} onChange={(e) => setFilter("sort", e.target.value)}>
                        <option value="newest">Newest</option>
                        <option value="low">Price: low to high</option>
                        <option value="high">Price: high to low</option>
                    </select>
                </label>
            </div>

            <div className="chips">
                {["", ...categories].map((name) => (
                    <button key={name} className="chip" aria-pressed={category === name}
                        onClick={() => setFilter("category", name)}>
                        {name || "All"}
                    </button>
                ))}
            </div>

            {visible.length === 0 ? (
                <div className="empty">
                    <h2>No products found</h2>
                    <p className="muted">Try another word or category.</p>
                    <Link className="btn" to="/products">Show all products</Link>
                </div>
            ) : (
                <div className="product-grid">
                    {visible.map((product) => <ProductCard key={product.productid} product={product} />)}
                </div>
            )}
        </div>
    );
}

export default Products;
