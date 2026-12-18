import { useState } from "react";
import API, { getErrorMessage } from "../../services/api";

// Adds a new product, or edits the given product
function ProductForm({ product, onSaved, onCancel }) {

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Flask reads this with request.form and request.files
        const formData = new FormData(e.target);
        const image = formData.get("image");
        if (image.name) {
            // the backend accepts only lowercase file types, so PHOTO.JPG -> photo.jpg
            formData.set("image", image, image.name.toLowerCase());
        } else {
            formData.delete("image");
        }

        setLoading(true);
        try {
            if (product) {
                await API.patch(`/admin/products/${product.productid}/update`, formData);
            } else {
                await API.post("/admin/products/add-product", formData);
            }
            onSaved(product ? "Product updated" : "Product added");
        } catch (err) {
            setError(getErrorMessage(err));
            setLoading(false);
        }
    };

    return (
        <form className="card product-form" onSubmit={handleSubmit}>
            <h2>{product ? `Edit ${product.productname}` : "Add product"}</h2>
            {error && <p className="message error" role="alert">{error}</p>}
            <div className="form-grid">
                <label>
                    Name
                    <input name="productname" maxLength="100" defaultValue={product?.productname} required />
                </label>
                <label>
                    Category
                    <input name="category" maxLength="100" defaultValue={product?.category} required />
                </label>
                <label>
                    Price (₹)
                    <input type="number" name="price" min="1" max="99999999" step="0.01"
                        defaultValue={product?.price} required />
                </label>
                <label>
                    Stock
                    <input type="number" name="stock" min="0" max="1000000"
                        defaultValue={product?.stock} required />
                </label>
                <label className="wide">
                    Description
                    <textarea name="description" rows="3" defaultValue={product?.description} required />
                </label>
                <label className="wide">
                    {product ? "New image (leave empty to keep the current one)" : "Image"}
                    <input type="file" name="image" accept=".png,.jpg,.jpeg,.webp" required={!product} />
                </label>
            </div>
            <div className="actions">
                <button type="button" className="btn-light" onClick={onCancel}>Cancel</button>
                <button disabled={loading}>{loading ? "Saving..." : "Save product"}</button>
            </div>
        </form>
    );
}

export default ProductForm;
