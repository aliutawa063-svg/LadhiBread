import { BrowserRouter, Routes, Route } from "react-router-dom";

// Customer
import Welcome from "./pages/customer/welcome/Welcome";
import Home from "./pages/customer/Home";
import Shop from "./pages/customer/Shop";
import ProductDetails from "./pages/customer/ProductDetails";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/Checkout";
import OrderSuccess from "./pages/customer/OrderSuccess";
import Orders from "./pages/customer/Orders";
import OrderTracking from "./pages/customer/OrderTracking";
import Profile from "./pages/customer/Profile";
import EditProfile from "./pages/customer/EditProfile";
import SavedAddress from "./pages/customer/SavedAddress";
import ContactInformation from "./pages/customer/ContactInformation";
import Wishlist from "./pages/customer/Wishlist";
import AppSettings from "./pages/customer/AppSettings";
import Notifications from "./pages/customer/Notifications";
import Login from "./pages/customer/Login";
import ForgotPassword from "./pages/customer/ForgotPassword";
import ResetPassword from "./pages/customer/ResetPassword";
import Register from "./pages/customer/Register";
import PaymentCallback from "./pages/customer/PaymentCallback";

// Admin
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AddProduct from "./pages/admin/AddProduct";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminOrders from "./pages/admin/AdminOrders";
import OrderDetails from "./pages/admin/OrderDetails";
import AdminCustomers from "./pages/admin/AdminCustomers";
import CustomerDetails from "./pages/admin/CustomerDetails";
import EditProduct from "./pages/admin/EditProduct";
import AdminPayments from "./pages/admin/AdminPayments";
import PaymentDetails from "./pages/admin/PaymentDetails";
import AdminReports from "./pages/admin/AdminReports";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminLogin from "./pages/admin/AdminLogin";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Welcome />} />
        <Route path="/home" element={<Home />} />
        <Route path="/notifications" element={<Notifications />}
/>
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:productId" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:orderId" element={<OrderTracking />} />
        <Route path="/payment/callback" element={<PaymentCallback />}/>
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/edit" element={<EditProfile />} />
        <Route path="profile/address" element={<SavedAddress />} />
        <Route path="/profile/contact" element={<ContactInformation />}/>
        <Route path="/wishlist" element={<Wishlist />}/>
        <Route
  path="/profile/settings"
  element={<AppSettings />}
/>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>
<Route
  path="/reset-password"
  element={<ResetPassword />}
/>

{/* AdminRoutes */}
<Route path="/admin/login" element={<AdminLogin />} />

<Route element={<AdminProtectedRoute />}>
  <Route path="/admin" element={<AdminLayout />}>
    <Route index element={<AdminDashboard />} />
    <Route path="products" element={<AdminProducts />} />
    <Route path="products/add" element={<AddProduct />} />
    <Route path="products/edit/:productId" element={<EditProduct />} />
    <Route path="orders" element={<AdminOrders />} />
    <Route path="orders/:orderId" element={<OrderDetails />} />
    <Route path="customers" element={<AdminCustomers />} />
    <Route path="customers/:customerId" element={<CustomerDetails />} />
    <Route path="payments" element={<AdminPayments />} />
    <Route path="payments/:paymentId" element={<PaymentDetails />} />
    <Route path="reports" element={<AdminReports />} />
    <Route path="settings" element={<AdminSettings />} />
    <Route path="notifications" element={<AdminNotifications />} />
  </Route>
</Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;