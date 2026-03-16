import { NavLink, useNavigate } from "react-router-dom";
import secureLocalStorage from "react-secure-storage";
import Swal from "sweetalert2";
import headerLogo from "../assets/headerLogo.png";

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const result = await Swal.fire({
        title: `Are you sure?`,
        text: `You want to logout`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#bababa",
        confirmButtonText: "Yes, logout!",
      });

      if (result.isConfirmed) {
        secureLocalStorage.clear();
        navigate("/");
      }
    } catch (error) {
      console.error("Error logging out:", error);
      Swal.fire({
        text: error.response?.data?.error || "Failed to logout",
        icon: "error",
      });
    }
  };

  const linkClasses = ({ isActive }) =>
    `flex items-center px-4 py-2 rounded transition ${
      isActive
        ? "bg-[#632d90] text-white font-semibold shadow-lg"
        : "text-gray-300 hover:bg-gray-800 hover:text-white"
    }`;

  return (
    <aside className="w-64 min-h-screen bg-gradient-to-br from-black to-[#283984] text-white flex flex-col shadow-lg">
      <div className="fixed mx-auto w-64">
        <div className="p-6 flex items-center justify-center border-b border-white/30">
          <img src={headerLogo} alt="NepalHaat" height={300} width={300} />
        </div>
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            <li>
              <NavLink to="/dashboard" className={linkClasses} end>
                <span className="material-icons-round mr-3">dashboard</span>
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink to="/orders" className={linkClasses}>
                <span className="material-icons-round mr-3">shopping_cart</span>
                Orders
              </NavLink>
            </li>
            <li>
              <NavLink to="/products" className={linkClasses} end>
                <span className="material-icons-round mr-3">hotel_class</span>
                Products
              </NavLink>
            </li>
            <li>
              <NavLink to="/customers" className={linkClasses} end>
                <span className="material-icons-round mr-3">diversity_1</span>
                Customers
              </NavLink>
            </li>
            <li>
              <NavLink to="/staff" className={linkClasses} end>
                <span className="material-icons-round mr-3">groups</span>
                Staff
              </NavLink>
            </li>
            <li>
              <NavLink to="/social-links" className={linkClasses} end>
                <span className="material-icons-round mr-3">share</span>
                Social Links
              </NavLink>
            </li>
            <li>
              <NavLink to="/coupons" className={linkClasses} end>
                <span className="material-icons-round mr-3">discount</span>
                Coupons
              </NavLink>
            </li>
            <li>
              <NavLink to="/contact-enquiries" className={linkClasses} end>
                <span className="material-icons-round mr-3">
                  contact_support
                </span>
                Customer Enquiry
              </NavLink>
            </li>
            <li>
              <NavLink to="/roles" className={linkClasses} end>
                <span className="material-icons-round mr-3">gpp_good</span>
                Roles & Permissions
              </NavLink>
            </li>
            <li>
              <NavLink to="/audit-logs" className={linkClasses} end>
                <span className="material-icons-round mr-3">view_list</span>
                Audit Logs
              </NavLink>
            </li>
            <li>
              <a
                href="#"
                className="flex items-center px-4 py-2 rounded text-gray-300 hover:bg-gray-800 hover:text-red-500 transition"
                onClick={handleLogout}
              >
                <span className="material-icons mr-3">logout</span>
                Logout
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
