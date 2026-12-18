import API from "./api";

// Adds to cart only when the total quantity is in stock
export async function addToCart(product, quantity) {
    const cart = await API.get("/cart");
    const item = cart.data.data.find((row) => row.productid === product.productid);
    const inCart = item ? item.quantity : 0;

    if (inCart + quantity > product.stock) {
        throw new Error(`Only ${product.stock} in stock, and you have ${inCart} in your cart`);
    }
    await API.post(`/products/${product.productid}/add-to-cart`, { quantity });
}

// The cart API has no image or stock, so take them from the products API
export async function fetchCart() {
    const [cart, products] = await Promise.all([API.get("/cart"), API.get("/products")]);
    const items = cart.data.data.map((item) => {
        const product = products.data.data.find((p) => p.productid === item.productid);
        return { ...item, stock: product.stock, filename: product.filename, category: product.category };
    });
    return { items, total: cart.data.total };
}
