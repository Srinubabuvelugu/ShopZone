import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import ProductImage from "../../components/ProductImage";
import API, { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";
import ProductForm from "./ProductForm";

function AdminProducts() {

    const [products, setProducts] = useState(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    // null = form closed, "new" = add form, product = edit form
    const [editing, setEditing] = useState(null);

    const loadProducts = () =>
        API.get("/admin/products")
            .then((response) => setProducts(response.data.data))
            .catch((err) => setError(getErrorMessage(err)));

    useEffect(() => {
        loadProducts();
    }, []);

    const openForm = (value) => {
        setMessage("");
        setEditing(value);
        window.scrollTo(0, 0);
    };

    // Load the latest data first, stock may have changed after this page was opened
    const handleEdit = (id) =>
        API.get(`/admin/products/${id}`)
            .then((response) => openForm(response.data.data))
            .catch((err) => setError(getErrorMessage(err)));

    const handleSaved = async (text) => {
        await loadProducts();
        setEditing(null);
        setMessage(text);
    };

    if (error) return <p className="message error">{error}</p>;
    if (!products) return <p className="muted">Loading products...</p>;

    return (
        <>
            <div className="page-head">
                <h1>Products</h1>
                {!editing && <button onClick={() => openForm("new")}><Plus size={18} /> Add product</button>}
            </div>
            {message && <p className="message success" role="status">{message}</p>}

            {editing && (
                <ProductForm
                    key={editing === "new" ? "new" : editing.productid}
                    product={editing === "new" ? null : editing}
                    onSaved={handleSaved}
                    onCancel={() => setEditing(null)}
                />
            )}

            {products.length === 0 ? <p className="muted">No products yet.</p> : (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product.productid}>
                                    <td>
                                        <div className="product-cell">
                                            <ProductImage key={product.filename} filename={product.filename} />
                                            {product.productname}
                                        </div>
                                    </td>
                                    <td>{product.category}</td>
                                    <td>{formatPrice(product.price)}</td>
                                    <td>{product.stock <= 5 ? <span className="stock-note">{product.stock} left</span> : product.stock}</td>
                                    <td><button className="btn-light" onClick={() => handleEdit(product.productid)}>Edit</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}

export default AdminProducts;
