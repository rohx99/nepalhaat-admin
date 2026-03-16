import { Routes, Route, useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import secureLocalStorage from "react-secure-storage";
import { useEffect } from "react";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products/Products";
import Staff from "./pages/Staff";
import Orders from "./pages/Orders";
import Customers from "./pages/Customers";
import Login from "./pages/Login";
import Roles from "./pages/Roles";
import AddProduct from "./pages/Products/AddProduct";
import EditProduct from "./pages/Products/EditProduct";
import axios from "axios";
import SocialLink from "./pages/SocialLink";
import Coupon from "./pages/Coupon";
import AuditLogs from "./pages/Audit";
import Contact from "./pages/Contact";
import Layout from "./layout/Layout";

const App = () => {
  document.title = "Dashboard | NepalHaat";

  const navigate = useNavigate();

  useEffect(() => {
    const user = secureLocalStorage.getItem("user");
    const token = secureLocalStorage.getItem("token");
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

    if (!user) {
      navigate("/");
    }
  }, [navigate]);

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={true}
        newestOnTop={true}
        rtl={false}
        pauseOnHover
        theme="light"
        // toastClassName={({ type }) =>
        //   `custom-toast custom-toast-${type || "default"}`
        // }
      />

      <Routes>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/coupons" element={<Coupon />} />
          <Route path="/products" element={<Products />} />
          <Route path="/add-product" element={<AddProduct />} />
          <Route path="/edit-product/:id" element={<EditProduct />} />
          <Route path="/staff" element={<Staff />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/roles" element={<Roles />} />
          <Route path="/social-links" element={<SocialLink />} />
          <Route path="/audit-logs" element={<AuditLogs />} />
          <Route path="/contact-enquiries" element={<Contact />} />
        </Route>
        <Route path="*" element={<NotFound />} />
        {/* Default route to redirect to login */}
        <Route path="/" element={<Login />} />
      </Routes>
    </>
  );
};

export default App;
