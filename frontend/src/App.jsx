import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ShopProvider from "./context/ShopProvider";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";
import StoreLayout from "./components/StoreLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminOrderDetails from "./pages/admin/AdminOrderDetails";

// Shop pages
import UserHome from "./pages/user/UserHome";
import Products from "./pages/user/Products";
import ProductDetails from "./pages/user/ProductDetails";
import Cart from "./pages/user/Cart";
import Checkout from "./pages/user/Checkout";
import MyOrders from "./pages/user/MyOrders";
import OrderDetails from "./pages/user/OrderDetails";

function App() {

    return (
        <BrowserRouter>
            <ShopProvider>
                <Routes>

                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route element={<StoreLayout />}>
                        {/* Anyone can see these */}
                        <Route path="/" element={<UserHome />} />
                        <Route path="/products" element={<Products />} />
                        <Route path="/products/:id" element={<ProductDetails />} />

                        {/* Login needed */}
                        <Route element={<ProtectedRoute />}>
                            <Route path="/cart" element={<Cart />} />
                            <Route path="/checkout" element={<Checkout />} />
                            <Route path="/orders" element={<MyOrders />} />
                            <Route path="/orders/:id" element={<OrderDetails />} />
                        </Route>
                    </Route>

                    {/* Only admin */}
                    <Route element={<ProtectedRoute allowedRole="admin" />}>
                        <Route element={<AdminLayout />}>
                            <Route path="/admin/dashboard" element={<AdminDashboard />} />
                            <Route path="/admin/products" element={<AdminProducts />} />
                            <Route path="/admin/users" element={<AdminUsers />} />
                            <Route path="/admin/orders" element={<AdminOrders />} />
                            <Route path="/admin/orders/:id" element={<AdminOrderDetails />} />
                        </Route>
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />

                </Routes>
            </ShopProvider>
        </BrowserRouter>
    );
}

export default App;
