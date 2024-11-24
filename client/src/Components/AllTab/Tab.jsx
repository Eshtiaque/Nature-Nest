import React from 'react';
import { FaHome } from 'react-icons/fa'; // For the Home icon
import { IoIosArrowDown } from 'react-icons/io'; // For the dropdown arrow icons
import { Link, NavLink } from 'react-router-dom';

const Tab = () => {
    return (
        <div className='max-w-7xl mx-auto lg:block md:block hidden relative z-20'>
            <div className="bg-white border-b border-t border-gray-200 shadow-sm">
                <div className="container mx-auto px-4">
                    <ul className="flex md:flex-wrap justify-center items-center space-x-6 py-4">
                        {/* Home Icon */}
                        <li>
                            <a href="/" className="text-black text-xl">
                                <FaHome />
                            </a>
                        </li>

                        {/* Trees */}
                        <li>
                            <div className="dropdown dropdown-bottom flex items-center">
                                <NavLink
                                    to="/trees"
                                    className={({ isActive }) =>
                                        isActive
                                          ? "text-black font-bold hover:font-black"
                                          : "text-black hover:font-black"
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Trees
                                </NavLink>
                                <button className="ml-1 flex items-center" tabIndex={0}>
                                    <IoIosArrowDown className="ml-1 transition-transform duration-300" />
                                </button>
                                <ul
                                    tabIndex={0}
                                    className="dropdown-content menu bg-white rounded-md z-[1] w-36 shadow-2xl transition-all duration-300 ease-in-out opacity-0 transform scale-95 group-hover:opacity-100 group-hover:scale-100 menu-sm mt-3 p-2 drop-shadow-lg shadow-green-400"
                                >
                                    <li className="p-2 rounded-md">
                                        <a href="/trees/deciduous" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Mahogany Trees</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/trees/coniferous" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Teak Trees</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/trees/flowering" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Pine Trees</a>
                                    </li>
                                </ul>
                            </div>
                        </li>

                        {/* Flowers */}
                        <li>
                            <div className="dropdown dropdown-bottom flex items-center">
                                <NavLink
                                    to="/flowers"
                                    className={({ isActive }) =>
                                        isActive
                                          ? "text-black font-bold hover:font-black"
                                          : "text-black hover:font-black"
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Flowers
                                </NavLink>
                                <button className="ml-1 flex items-center" tabIndex={0}>
                                    <IoIosArrowDown className="ml-1 transition-transform duration-300" />
                                </button>
                                <ul
                                    tabIndex={0}
                                    className="dropdown-content menu bg-white rounded-md z-[1] w-36 shadow-2xl transition-all duration-300 ease-in-out opacity-0 transform scale-95 group-hover:opacity-100 group-hover:scale-100 menu-sm mt-3 p-2 drop-shadow-lg shadow-green-400"
                                >
                                    <li className="p-2 rounded-md">
                                        <a href="/flowers/annual" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Rose Flowers</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/flowers/perennial" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Tulip Flowers</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/flowers/bulbs" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Sunflower</a>
                                    </li>
                                </ul>
                            </div>
                        </li>

                        {/* Green Plants */}
                        <li>
                            <div className="dropdown dropdown-bottom flex items-center">
                                <NavLink
                                    to="/green-plants"
                                    className={({ isActive }) =>
                                        isActive
                                          ? "text-black font-bold hover:font-black"
                                          : "text-black hover:font-black"
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Green Plants
                                </NavLink>
                                <button className="ml-1 flex items-center" tabIndex={0}>
                                    <IoIosArrowDown className="ml-1 transition-transform duration-300" />
                                </button>
                                <ul
                                    tabIndex={0}
                                    className="dropdown-content menu bg-white rounded-md z-[1] w-36 shadow-2xl transition-all duration-300 ease-in-out opacity-0 transform scale-95 group-hover:opacity-100 group-hover:scale-100 menu-sm mt-3 p-2 drop-shadow-lg shadow-green-400"
                                >
                                    <li className="p-2 rounded-md">
                                        <a href="/green-plants/indoor" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Indoor Plants</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/green-plants/outdoor" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Outdoor Plants</a>
                                    </li>
                                </ul>
                            </div>
                        </li>

                        {/* Fruits */}
                        <li>
                            <div className="dropdown dropdown-bottom flex items-center">
                                <NavLink
                                    to="/fruits"
                                    className={({ isActive }) =>
                                        isActive
                                          ? "text-black font-bold hover:font-black"
                                          : "text-black hover:font-black"
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Fruits
                                </NavLink>
                                <button className="ml-1 flex items-center" tabIndex={0}>
                                    <IoIosArrowDown className="ml-1 transition-transform duration-300" />
                                </button>
                                <ul
                                    tabIndex={0}
                                    className="dropdown-content menu bg-white rounded-md z-[1] w-36 shadow-2xl transition-all duration-300 ease-in-out opacity-0 transform scale-95 group-hover:opacity-100 group-hover:scale-100 menu-sm mt-3 p-2 drop-shadow-lg shadow-green-400"
                                >
                                    <li className="p-2 rounded-md">
                                        <a href="/fruits/citrus" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Apple Fruits</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/fruits/berries" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">
                                        Berries Fruits</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/fruits/stone" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Orange Fruits</a>
                                    </li>
                                </ul>
                            </div>
                        </li>

                        {/* Vegetables */}
                        <li>
                            <div className="dropdown dropdown-bottom flex items-center">
                                <NavLink
                                    to="/vegetables"
                                    className={({ isActive }) =>
                                        isActive
                                          ? "text-black font-bold hover:font-black"
                                          : "text-black hover:font-black"
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Vegetables
                                </NavLink>
                                <button className="ml-1 flex items-center" tabIndex={0}>
                                    <IoIosArrowDown className="ml-1 transition-transform duration-300" />
                                </button>
                                <ul
                                    tabIndex={0}
                                    className="dropdown-content menu bg-white rounded-md z-[1] w-36 shadow-2xl transition-all duration-300 ease-in-out opacity-0 transform scale-95 group-hover:opacity-100 group-hover:scale-100 menu-sm mt-3 p-2 drop-shadow-lg shadow-green-400"
                                >
                                    <li className="p-2 rounded-md">
                                        <a href="/vegetables/leafy" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Spinach Vegetables</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/vegetables/root" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">
                                        Broccoli Vegetables</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/vegetables/cruciferous" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Spinach Vegetables</a>
                                    </li>
                                </ul>
                            </div>
                        </li>

                        {/* Seeds */}
                        <li>
                            <div className="dropdown dropdown-bottom flex items-center">
                                <NavLink
                                    to="/seeds"
                                    className={({ isActive }) =>
                                        isActive
                                          ? "text-black font-bold hover:font-black"
                                          : "text-black hover:font-black"
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Seeds
                                </NavLink>
                                <button className="ml-1 flex items-center" tabIndex={0}>
                                    <IoIosArrowDown className="ml-1 transition-transform duration-300" />
                                </button>
                                <ul
                                    tabIndex={0}
                                    className="dropdown-content menu bg-white rounded-md z-[1] w-36 shadow-2xl transition-all duration-300 ease-in-out opacity-0 transform scale-95 group-hover:opacity-100 group-hover:scale-100 menu-sm mt-3 p-2 drop-shadow-lg shadow-green-400"
                                >
                                    <li className="p-2 rounded-md">
                                        <a href="/seeds/flower-seeds" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Sunflower Seeds</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/seeds/vegetable-seeds" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Pumpkin Seeds</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/seeds/herb-seeds" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Chia Seeds</a>
                                    </li>
                                </ul>
                            </div>
                        </li>

                        {/* Other */}
                        <li>
                            <div className="dropdown dropdown-bottom flex items-center">
                                <NavLink
                                    to="/other"
                                    className={({ isActive }) =>
                                        isActive
                                          ? "text-black font-bold hover:font-black"
                                          : "text-black hover:font-black"
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Other
                                </NavLink>
                                <button className="ml-1 flex items-center" tabIndex={0}>
                                    <IoIosArrowDown className="ml-1 transition-transform duration-300" />
                                </button>
                                <ul
                                    tabIndex={0}
                                    className="dropdown-content menu bg-white rounded-md z-[1] w-36 shadow-2xl transition-all duration-300 ease-in-out opacity-0 transform scale-95 group-hover:opacity-100 group-hover:scale-100 menu-sm mt-3 p-2 drop-shadow-lg shadow-green-400"
                                >
                                    <li className="p-2 rounded-md">
                                        <a href="/other/tools" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Gardening Tools</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/other/supplies" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Gardening Supplies</a>
                                    </li>
                                    <li className="p-2 rounded-md">
                                        <a href="/other/decor" className="block w-full hover:bg-green-600 hover:text-white hover:font-black">Garden Decor</a>
                                    </li>
                                </ul>
                            </div>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Tab;
