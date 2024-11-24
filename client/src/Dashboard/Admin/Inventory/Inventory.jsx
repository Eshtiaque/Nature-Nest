import React, { useState, useEffect } from 'react';
import useAdmin from '../../../hooks/useAdmin';

const Inventory = () => {
    const [ isAdmin ] = useAdmin()
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState('All');
    const [filteredProducts, setFilteredProducts] = useState([]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch('/data.json'); // Replace with the correct path to your JSON file
                const data = await response.json();
                setProducts(data);

                // Extract unique categories
                const uniqueCategories = ['All', ...new Set(data.map(product => product.category))];
                setCategories(uniqueCategories);
                setFilteredProducts(data);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };
        fetchProducts();
    }, []);

    const handleCategoryChange = (category) => {
        setActiveCategory(category);
        setFilteredProducts(category === 'All' ? products : products.filter(product => product.category === category));
    };

    return (
        <div className=" mx-auto px-4 py-6">
            <h1 className="text-3xl font-black uppercase mb-8 text-black">Inventory </h1>

            {/* Category Tabs */}
            <div className="flex space-x-4 mb-6 overflow-x-auto">
                {categories.map(category => (
                    <button
                        key={category}
                        onClick={() => handleCategoryChange(category)}
                        className={`px-5 py-2 rounded-full font-semibold ${activeCategory === category ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700'
                            }`}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* Product Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProducts.map(product => (
                    <div
                        key={product.id}
                        className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 flex"
                    >
                        {/* Image Section */}
                        <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-2/4 object-cover"
                        />

                        {/* Product Details Section */}
                        <div className="w-2/3 p-4 flex flex-col justify-between">
                            {/* Product Info */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">{product.name}</h3>
                                <p className="text-sm text-gray-500 mt-1">{product.subCategory}</p>
                                <div className="flex justify-between items-center mt-2">
                                    <span className="text-green-600 text-3xl font-semibold">{product.price}৳</span>
                                    {product.originalPrice && (
                                        <span className="text-sm line-through text-gray-400">{product.originalPrice}</span>
                                    )}
                                </div>
                                <p className="text-sm text-gray-500 mt-2">Available: {product.quantity}</p>
                            </div>

                            {isAdmin ?
                                <div>
                                    {/* Action Buttons */}
                                    <div className="flex justify-end mt-4 space-x-2">
                                        <button className="bg-gradient-to-r from-green-400 to-green-600 text-white font-semibold rounded-lg hover:scale-105 transform transition
                    
                    btn btn-sm rounded-l-lg ">
                                            Edit
                                        </button>
                                        <button className="
                    bg-gradient-to-r from-red-400 to-red-600 text-white font-semibold rounded-lg hover:scale-105 transform transition

                    btn btn-sm  rounded-r-lg ">
                                            Delete
                                        </button>
                                    </div>
                                </div>
                                : <div>
                                    <h1 className='bg-green-500 text-center text-white font-black rounded-lg'>Happy Shopping</h1>
                                </div>

                            }
                        </div>
                    </div>
                ))}
            </div>

        </div>
    );
};

export default Inventory;
