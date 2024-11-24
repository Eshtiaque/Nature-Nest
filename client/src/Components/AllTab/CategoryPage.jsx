import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { HiOutlineChevronDown } from 'react-icons/hi'; 


const CategoryPage = () => {
    const { category } = useParams();
    const [data, setData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [minPrice, setMinPrice] = useState(0);
    const [maxPrice, setMaxPrice] = useState(1000); // Assuming 1000 is the maximum price
    const [minQuantity, setMinQuantity] = useState(1);
    const [maxQuantity, setMaxQuantity] = useState(100); // Assuming 100 is the maximum quantity
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedQuantity, setSelectedQuantity] = useState('');
    const [inStock, setInStock] = useState(false);

    //filter system
    const [isOpen, setIsOpen] = useState(false);
    const [selected, setSelected] = useState('Filter By');

    const toggleDropdown = () => setIsOpen(!isOpen);

    const handleSelection = (selection) => {
        setSelected(selection);
        setIsOpen(false);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await fetch('/data.json');
                if (!response.ok) throw new Error('Network response was not ok');
                const result = await response.json();
                setData(result);
                setFilteredData(result);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleFilter = () => {
        let filtered = data;

        // Filter by price range
        filtered = filtered.filter(product => product.price >= minPrice && product.price <= maxPrice);

        // Filter by size
        if (selectedSize) {
            filtered = filtered.filter(product => product.size === selectedSize);
        }

        // Filter by quantity
        if (selectedQuantity) {
            filtered = filtered.filter(product => product.quantity >= minQuantity && product.quantity <= maxQuantity);
        }

        // Filter by In Stock status
        if (inStock) {
            filtered = filtered.filter(product => product.inStock);
        }

        setFilteredData(filtered);
    };

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <div className="max-w-7xl mx-auto flex gap-6 py-6 relative z-10">
            {/* Sidebar Filters */}
            <aside className="w-1/4 h-full bg-white shadow-2xl p-6 relative z-50 rounded-lg ">
                <h2 className="text-xl font-semibold mb-6 text-gray-800">Filter Products</h2>

                {/* Price Range Filter */}
                <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-700">Price Range</h3>
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-sm">Min: {minPrice}৳</span>
                        <span className="text-sm">Max: {maxPrice}৳</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="1000"
                        value={minPrice}
                        onChange={e => setMinPrice(Number(e.target.value))}
                        className="w-full mb-4 range-success range range-xs"
                    />
                    <input
                        type="range"
                        min="0"
                        max="1000"
                        value={maxPrice}
                        onChange={e => setMaxPrice(Number(e.target.value))}
                        className="w-full range-success range range-xs"
                    />
                </div>

                {/* Quantity Range Filter */}
                <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-700">Quantity Range</h3>
                    <div className="flex items-center justify-between mb-4 400">
                        <span className="text-sm">Min: {minQuantity}</span>
                        <span className="text-sm">Max: {maxQuantity}</span>
                    </div>
                    <input
                        type="range"
                        min="1"
                        max="100"
                        value={minQuantity}
                        onChange={e => setMinQuantity(Number(e.target.value))}
                        className="w-full mb-4 range-success range range-xs "
                    />
                    {/* <input type="range" min={0} max="100" value="40" className="range range-xs range-success" /> */}

                    <input
                        type="range"
                        min="1"
                        max="100"
                        value={maxQuantity}
                        onChange={e => setMaxQuantity(Number(e.target.value))}
                        className="w-full range-success range range-xs"
                    />
                </div>

                {/* Size Filters */}
                <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-700">Size</h3>
                    <div className="mt-2 space-y-2">
                        {['Small', 'Medium', 'Large'].map(size => (
                            <label key={size} className="flex items-center">
                                <input
                                    type="radio"
                                    name="size"
                                    value={size}
                                    checked={selectedSize === size}
                                    onChange={() => setSelectedSize(size)}
                                    className="mr-2 radio-success radio radio-sm"
                                />
                                <span className="text-gray-700">{size}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* In Stock Filter */}
                <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-700">Products</h3>
                    <label className="flex items-center">
                        <input
                            type="checkbox"
                            checked={inStock}
                            onChange={() => setInStock(prev => !prev)}
                            className="mr-2"
                        />
                        <span className="text-gray-700">  In Stock </span>
                    </label>
                </div>

                {/* Filter Button */}
                <button
                    className="w-full bg-orange-500  py-2  mt-4  duration-300 hover:bg-orange-600 

                    bg-gradient-to-r from-green-400 to-green-600 text-white font-semibold rounded-lg hover:scale-105 transform transition"
                    onClick={handleFilter}
                >
                    Apply Filters
                </button>
            </aside>

            {/* Products Grid */}
            <div className="w-3/4 z-50">
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-2xl font-semibold capitalize">category: {category}</h1>
                    <div className="dropdown dropdown-end">
                        <div
                            tabIndex={0}
                            role="button"
                            className=" px-3 py-1 rounded-xl bg-green-100 m-1 flex items-center space-x-2"
                            onClick={toggleDropdown}
                        >
                            <span>Filter</span>
                            <HiOutlineChevronDown className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </div>

                        {isOpen && (
                            <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-[1] w-52 p-2 shadow">
                                <li className='hover:rounded-xl'>
                                    <a>Default</a>
                                </li>
                                <li className='hover:rounded-xl'>
                                    <a>Price: Low to high</a>
                                </li>
                                <li className='hover:rounded-xl'>
                                    <a>Price : High to Low</a>
                                </li>
                            </ul>
                        )}
                    </div>


                    {/* 
                    
                    
                    */}

                </div>
                <div className="grid grid-cols-4 gap-6 ">
                    {filteredData.length > 0 ? (
                        filteredData.map(product => (
                            <div key={product.id} className="bg-white p-2 rounded-lg shadow-sm border">
                                <Link to="/product">
                                    <img src={product.images[0]} alt={product.name} className="w-full  object-cover rounded" />
                                </Link>
                                <h3 className="text-lg font-medium mt-2 mb-1">{product.name}</h3>
                                <p className="text-sm text-gray-600">{product.code}</p>
                                <div className="flex items-center mt-2">
                                    <span className="text-lg font-bold text-gray-800">{product.price}৳</span>
                                    {product.originalPrice && (
                                        <span className="text-sm line-through text-gray-500 ml-2">{product.originalPrice}৳</span>
                                    )}
                                </div>
                                <div className="flex gap-2 mt-4">
                                    <button className="flex-1  text-white  rounded-lg 
                                    btn-sm
                                     bg-gradient-to-r from-green-400 to-green-600  font-semibold hover:scale-105 transform transition
                                     ">Buy Now</button>
                                    <button className="flex-1 border border-green-500 text-green-500  btn-sm rounded-lg">Add Cart</button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div>No items found.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CategoryPage;
