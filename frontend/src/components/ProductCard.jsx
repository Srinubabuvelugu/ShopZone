import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { getErrorMessage } from "../services/api";
import { addToCart } from "../services/cart";
import { formatPrice } from "../utils/format";
import ProductImage from "./ProductImage";

function ProductCard({ product }) {

    const navigate = useNavigate();
    const location = useLocation();
    const { user, refreshCart, showToast } = useShop();
    const [loading, setLoading] = useState(false);

    const handleAdd = async () => {
        if (!user) {
            navigate("/login", { state: { from: location.pathname + location.search } });
            return;
        }
        setLoading(true);
        try {
            await addToCart(product, 1);
            await refreshCart();
            showToast(`${product.productname} added to cart`);
        } catch (err) {
            showToast(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <article className="product-card">
            <Link to={`/products/${product.productid}`} className="product-link">
                <ProductImage filename={product.filename} />
                <h3>{product.productname}</h3>
                <span className="muted">{product.category}</span>
            </Link>
            <div className="product-buy">
                <strong>{formatPrice(product.price)}</strong>
                {product.stock > 0 ? (
                    <button className="btn-icon" onClick={handleAdd} disabled={loading}
                        aria-label={`Add ${product.productname} to cart`}>
                        <Plus size={20} />
                    </button>
                ) : <span className="muted">Sold out</span>}
            </div>
            {product.stock > 0 && product.stock <= 5 && (
                <span className="stock-note">Only {product.stock} left</span>
            )}
        </article>
    );
}

export default ProductCard;
