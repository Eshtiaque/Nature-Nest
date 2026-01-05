import React, { useState, useRef, useEffect } from 'react'; // useRef, useEffect যোগ করা হয়েছে
import { FaBars, FaExternalLinkAlt } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { CgProfile, CgNametag, CgMail } from "react-icons/cg";
import { MdNotificationsNone } from "react-icons/md";
import { IoCloseCircleOutline } from "react-icons/io5"; // পপআপ ক্লোজ করার জন্য
import useAuth from '../../../hooks/useAuth';
import useAdmin from '../../../hooks/useAdmin';
import Greeting from '../Gretttings/Greeting';
import { toast } from 'sonner';

const TopNav = () => {
    const { user, logOut } = useAuth();
    const [isAdmin] = useAdmin();
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const [dbUser, setDbUser] = useState(null);
    useEffect(() => {
        if (user?.email) {
            fetch(`https://nature-nest-backend.onrender.com/api/v1/users/${user.email}`)
                .then(res => res.json())
                .then(data => {
                    setDbUser(data.data);
                    console.log(data?.data?.name);
                });
        }
    }, [user?.email]);

    const nameToShow = dbUser?.name || user?.displayName || (user ? 'User' : 'Guest');


    // --- সার্চ লজিক স্টেট ---
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const modalRef = useRef(null);

    const handleSearch = async () => {
        if (!searchTerm.trim()) return;
        setIsLoading(true);
        setIsModalOpen(true);
        try {
            const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/products?searchTerm=${searchTerm}`);
            const result = await response.json();
            if (result.success) setProducts(result.data);
            else setProducts([]);
        } catch (error) {
            setProducts([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleProductClick = (id) => {
        setIsModalOpen(false);
        setSearchTerm('');
        navigate(`/products/${id}`);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (modalRef.current && !modalRef.current.contains(event.target)) setIsModalOpen(false);
        };
        if (isModalOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isModalOpen]);

    const handleLogout = () => {
        logOut();
        toast.success("Logged out successfully!");
        navigate('/');
    };

    return (
        <div>
            {/* Slim Top-bar - আগের মতোই সব */}
            <div className="h-16 md:h-20 justify-between flex items-center fixed top-0 left-0 right-0 z-50 px-4 lg:px-6 bg-white shadow-sm">

                <div className="flex items-center gap-3">
                    <label htmlFor="my-drawer-2" className="p-3 rounded-xl btn-glass text-sm lg:text-xl text-green-600 border border-green-600 shadow-2xl lg:hidden" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                        <FaBars />
                    </label>
                    <p className="font-black text-lg lg:text-2xl hidden lg:block md:block bg-gradient-to-r from-emerald-700 via-yellow-500 to-green-600 bg-clip-text text-transparent pe-32">NatureNest</p>
                    <div className='px-12'> <Greeting /> </div>
                </div>

                {/* সার্চ সেকশন - ডিজাইন আগের মতো, শুধু লজিক ও পপআপ যোগ */}
                <div className="flex items-center gap-4">
                    <div className="relative w-full max-w-md" ref={modalRef}>
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            className="w-full pl-10 pr-16 py-2 rounded-full bg-gray-50 text-gray-700 placeholder-gray-400 shadow-md focus:outline-none focus:ring-2 focus:ring-green-500 transition duration-200"
                        />
                        <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M12.9 14.32a7 7 0 1 1 1.41-1.41l4.32 4.32a1 1 0 0 1-1.41 1.41l-4.32-4.32ZM14 8a6 6 0 1 0-12 0 6 6 0 0 0 12 0Z" clipRule="evenodd" />
                            </svg>
                        </span>
                        <button onClick={handleSearch} className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-green-500 text-white text-sm py-1 px-3 rounded-full hover:bg-green-600 transition duration-200 bg-gradient-to-r from-green-400 to-green-600 font-semibold shadow-md hover:scale-105">
                            Search
                        </button>

                        {/* --- সার্চ রেজাল্ট পপআপ (নতুন ডিজাইন) --- */}
                        {isModalOpen && (
                            <div className="absolute top-12 left-0 w-full lg:w-[450px] bg-white rounded-2xl shadow-2xl border border-gray-100 z-[999] overflow-hidden">
                                <div className="p-3 border-b border-gray-100 flex justify-between items-center bg-green-50/30">
                                    <span className="text-[10px] font-bold text-green-700 uppercase tracking-widest">
                                        {isLoading ? "Searching..." : `Results: ${products.length}`}
                                    </span>
                                    <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                                        <IoCloseCircleOutline className="text-2xl" />
                                    </button>
                                </div>

                                <div className="max-h-[350px] overflow-y-auto p-2 space-y-1 custom-scrollbar">
                                    {isLoading ? (
                                        <div className="p-4 text-center text-green-600 animate-pulse font-bold">Loading...</div>
                                    ) : products.length === 0 ? (
                                        <div className="text-center py-10 text-gray-400 text-xs italic">No items found.</div>
                                    ) : (
                                        products.map((product) => (
                                            <div
                                                key={product._id}
                                                onClick={() => handleProductClick(product._id)}
                                                className="group flex items-center gap-4 p-2 rounded-xl transition-all duration-300 cursor-pointer hover:bg-green-600"
                                            >
                                                <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                                    <img src={product.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-sm text-gray-800 truncate group-hover:text-white">{product.name}</h4>
                                                    <p className="text-[10px] text-gray-400 group-hover:text-green-100 italic">NatureNest Plant</p>
                                                </div>
                                                <div className="text-right pr-2">
                                                    <span className="text-green-600 font-black text-sm group-hover:text-white">৳{product.price}</span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* বাকি সব আইকন ও ইউজার ইনফো আগের মতোই */}
                    {user && (
                        <Link to="/dashboard/notifications">
                            <button className="flex relative">
                                <CgMail className="text-3xl lg:text-2xl text-black" />
                                <span className="absolute -top-1 -right-1 bg-black text-white text-xs rounded-full px-1">0</span>
                            </button>
                        </Link>
                    )}
                    {user && (
                        <Link to="/dashboard/notifications">
                            <button className="flex relative">
                                <MdNotificationsNone className="text-3xl lg:text-2xl text-black font-black" />
                                <span className="absolute -top-1 -right-1 bg-black text-white text-xs rounded-full px-1">0</span>
                            </button>
                        </Link>
                    )}

                    <div className="flex items-center gap-2 p-2 rounded-md">
                        <div>
                            <p className="text-base flex items-center gap-2 font-medium text-black my-1"><CgNametag /> {nameToShow}</p>
                            <p className="text-xs text-black">{user?.email}</p>
                        </div>
                    </div>

                    <div className="dropdown dropdown-end">
                        <label tabIndex={0} className="btn btn-ghost btn-circle avatar">
                            <div className="w-10 lg:w-12 rounded-full border-2 border-green-500">
                                <img src={dbUser?.image || user?.photoURL || "https://via.placeholder.com/150"} alt="" />
                            </div>
                        </label>
                        <ul tabIndex={0} className="dropdown-content menu rounded-box border-b border-t border-gray-200 menu-sm bg-base-100 z-[1] mt-3 w-52 shadow-xl">
                            <li><a href="/profile" className="flex items-center gap-4 p-2 hover:bg-green-200"><CgProfile className="text-2xl" /> Profile</a></li>
                            <li><button onClick={handleLogout} className="flex items-center gap-4 p-2 hover:bg-green-200"><FaExternalLinkAlt className="text-xl" /> Logout</button></li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TopNav;