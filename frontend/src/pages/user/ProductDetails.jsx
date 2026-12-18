import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import ProductImage from "../../components/ProductImage";
import { useShop } from "../../context/ShopContext";
import API, { getErrorMessage } from "../../services/api";
import { addToCart } from "../../services/cart";
import { formatPrice } from "../../utils/format";

function ProductDetails() {

    const { id } = useParams();
    const navigate = useNavigate();
    const { user, refreshCart, showToast } = useShop();

    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        API.get(`/products/${id}`)
            .then((response) => {
                // the API sends an empty list when the product does not exist
                if (response.data.data.productid) setProduct(response.data.data);
                else setError("Product not found");
            })
            .catch((err) => setError(getErrorMessage(err)));
    }, [id]);

    const handleAdd = async (goToCart) => {
        if (!user) {
            navigate("/login", { state: { from: `/products/${id}` } });
            return;
        }
        setError("");
        setLoading(true);
        try {
            await addToCart(product, quantity);
            await refreshCart();
            if (goToCart) navigate("/cart");
            else showToast(`${product.productname} added to cart`);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    if (!product) {
        return (
            <div className="wrap page">
                {error
                    ? <div className="empty"><h1>{error}</h1><Link className="btn" to="/products">Browse products</Link></div>
                    : <p className="muted">Loading product...</p>}
            </div>
        );
    }

    return (
        <div className="wrap page">
            <Link to="/products" className="back"><ArrowLeft size={18} /> All products</Link>
            <div className="product-details">
                <ProductImage filename={product.filename} alt={product.productname} />
                <div>
                    <Link to={`/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
                    <h1>{product.productname}</h1>
                    <p className="price">{formatPrice(product.price)}</p>
                    <p className="description">{product.description}</p>

                    {product.stock > 0 ? (
                        <>
                            <p className={product.stock <= 5 ? "stock-note" : "muted"}>
                                {product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
                            </p>
                            <div className="buy-row">
                                <div className="stepper">
                                    <button aria-label="Decrease quantity" disabled={quantity <= 1}
                                        onClick={() => setQuantity(quantity - 1)}><Minus size={16} /></button>
                                    <span aria-label="Quantity">{quantity}</span>
                                    <button aria-label="Increase quantity" disabled={quantity >= product.stock}
                                        onClick={() => setQuantity(quantity + 1)}><Plus size={16} /></button>
                                </div>
                                <button disabled={loading} onClick={() => handleAdd(false)}>
                                    <ShoppingBag size={18} /> Add to cart
                                </button>
                                <button className="btn-sun" disabled={loading} onClick={() => handleAdd(true)}>Buy now</button>
                            </div>
                        </>
                    ) : <p className="danger">Sold out</p>}

                    {error && <p className="message error" role="alert">{error}</p>}
                </div>
            </div>
        </div>
    );
}

export default ProductDetails;
