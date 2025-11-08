import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaBoxOpen,
  FaDollarSign,
  FaUsers,
  FaChartBar,
  FaTags,
  FaStar,
  FaFileAlt,
  FaCog,
  FaChevronDown,
  FaChevronUp
} from "react-icons/fa";

const AdminLinks = () => {
  const [isGeneralOpen, setIsGeneralOpen] = useState(true);
  const [isManagementOpen, setIsManagementOpen] = useState(true);

  return (
    <div>
      {/* General Section */}
      <div>
        <div
          className="flex items-center justify-between cursor-pointer p-3 rounded-lg"
          onClick={() => setIsGeneralOpen(!isGeneralOpen)}
        >
          <span className="font-semibold">General</span>
          {isGeneralOpen ? <FaChevronUp /> : <FaChevronDown />}
        </div>
        {isGeneralOpen && (
          <div>
            <NavLink
              to="/dashboard"
              end  // Ensures this is only active for "/dashboard"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav 
                ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : ' hover:text-black hover:font-black '}`
              }
            >
              <FaHome />
              <span className="ml-2">Dashboard</span>
            </NavLink>
            <NavLink
              to="/dashboard/inventory"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav 
                ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : ' hover:text-black hover:font-black '}`
              }
            >
              <FaDollarSign />
              <span className="ml-2">Inventory</span>
            </NavLink>
            {/* <NavLink
              to="/dashboard/settings"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav 
                ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : ' hover:text-black hover:font-black '}`
              }
            >
              <FaCog />
              <span className="ml-2">Settings</span>
            </NavLink> */}
          </div>
        )}
      </div>

      {/* Management Section */}
      <div>
        <div
          className="flex items-center justify-between cursor-pointer p-3 rounded-lg"
          onClick={() => setIsManagementOpen(!isManagementOpen)}
        >
          <span className="font-semibold">Management</span>
          {isManagementOpen ? <FaChevronUp /> : <FaChevronDown />}
        </div>
        {isManagementOpen && (
          <div>
            <NavLink
              to="/dashboard/manage-products"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav 
                ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : ' hover:text-black hover:font-black '}`
              }
            >
              <FaBoxOpen />
              <span className="ml-2">Manage Products</span>
            </NavLink>
            <NavLink
              to="/dashboard/orders"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav 
                ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : ' hover:text-black hover:font-black '}`
              }
            >
              <FaTags />
              <span className="ml-2">Orders</span>
            </NavLink>
            <NavLink
              to="/dashboard/users"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav 
                ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : ' hover:text-black hover:font-black '}`
              }
            >
              <FaUsers />
              <span className="ml-2">Users</span>
            </NavLink>
            {/* <NavLink
              to="/dashboard/analytics"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav 
                ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : ' hover:text-black hover:font-black '}`
              }
            >
              <FaChartBar />
              <span className="ml-2">Analytics</span>
            </NavLink> */}
            <NavLink
              to="/dashboard/promotions"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav 
                ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : ' hover:text-black hover:font-black '}`
              }
            >
              <FaTags />
              <span className="ml-2">Promotions</span>
            </NavLink>
            <NavLink
              to="/dashboard/feedback"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav 
                ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : ' hover:text-black hover:font-black '}`
              }
            >
              <FaStar />
              <span className="ml-2">Review & Feedback</span>
            </NavLink>
            {/* <NavLink
              to="/dashboard/reports"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav 
                ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : ' hover:text-black hover:font-black '}`
              }
            >
              <FaFileAlt />
              <span className="ml-2">Reports</span>
            </NavLink> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLinks;
