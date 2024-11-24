// UserLinks.jsx
import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaTree,
  FaShoppingCart,
  FaBox,
  FaHeart,
  FaStar,
  FaTruck,
  FaQuestionCircle,
  FaUserFriends,
  FaChevronDown,
  FaChevronUp
} from "react-icons/fa";

const UserLinks = () => {
  const [isGeneralOpen, setIsGeneralOpen] = useState(true);
  const [isAccountOpen, setIsAccountOpen] = useState(true);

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
              end
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : 'hover:text-black hover:font-black'}`
              }
            >
              <FaHome />
              <span className="ml-2">Dashboard</span>
            </NavLink>
            <NavLink
              to="/dashboard/inventory"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : 'hover:text-black hover:font-black'}`
              }
            >
              <FaTree />
              <span className="ml-2">Shops</span>
            </NavLink>
            <NavLink
              to="/dashboard/cart"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : 'hover:text-black hover:font-black'}`
              }
            >
              <FaShoppingCart />
              <span className="ml-2">My Cart</span>
            </NavLink>
            <NavLink
              to="/dashboard/myOrder"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : 'hover:text-black hover:font-black'}`
              }
            >
              <FaBox />
              <span className="ml-2">My Orders</span>
            </NavLink>
            {/* <NavLink
              to="/dashboard/favorites"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : 'hover:text-black hover:font-black'}`
              }
            >
              <FaHeart />
              <span className="ml-2">Favorites</span>
            </NavLink> */}
          </div>
        )}
      </div>

      {/* Account Section */}
      <div>
        <div
          className="flex items-center justify-between cursor-pointer p-3 rounded-lg"
          onClick={() => setIsAccountOpen(!isAccountOpen)}
        >
          <span className="font-semibold">Account</span>
          {isAccountOpen ? <FaChevronUp /> : <FaChevronDown />}
        </div>
        {isAccountOpen && (
          <div>
            {/* <NavLink
              to="/dashboard/track-order"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : 'hover:text-black hover:font-black'}`
              }
            >
              <FaTruck />
              <span className="ml-2">Track Order</span>
            </NavLink> */}
            {/* <NavLink
              to="/dashboard/feedback"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : 'hover:text-black hover:font-black'}`
              }
            >
               <FaStar />
              <span className="ml-2">Feedback</span>
            </NavLink> */}
            
            <NavLink
              to="/dashboard/support"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : 'hover:text-black hover:font-black'}`
              }
            >
              <FaQuestionCircle />
              <span className="ml-2">Support / Help Center</span>
            </NavLink>
            {/* <NavLink
              to="/dashboard/refer-friend"
              className={({ isActive }) =>
                `flex flex-row items-center p-3 nav ${isActive ? 'text-black rounded-lg bg-green-200 font-semibold' : 'hover:text-black hover:font-black'}`
              }
            >
              <FaUserFriends />
              <span className="ml-2">Refer a Friend</span>
            </NavLink> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserLinks;
