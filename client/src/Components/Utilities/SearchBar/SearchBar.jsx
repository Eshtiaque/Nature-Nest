import React, { useState, useRef, useEffect } from 'react';
import { GoSearch } from 'react-icons/go';
import { useNavigate } from 'react-router-dom';
import { IoCloseCircleOutline } from "react-icons/io5"; 

const SearchComponent = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const modalRef = useRef(null);
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setIsLoading(true);
    setIsModalOpen(true); 
    try {
      const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/products?searchTerm=${searchTerm}`);
      const result = await response.json();
      if (result.success && Array.isArray(result.data)) {
        setProducts(result.data);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProductClick = (productId) => {
    setIsModalOpen(false);
    setSearchTerm('');
    navigate(`/products/${productId}`); 
  };

  const SkeletonCard = () => (
    <div className="bg-gray-50 animate-pulse rounded-xl p-2 h-20 flex items-center gap-4 mb-2">
      <div className="bg-gray-200 h-16 w-16 rounded-lg flex-shrink-0"></div>
      <div className="flex-1 space-y-2">
        <div className="bg-gray-200 h-3 w-3/4 rounded"></div>
        <div className="bg-gray-200 h-2 w-1/4 rounded"></div>
      </div>
    </div>
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setIsModalOpen(false);
      }
    };
    if (isModalOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isModalOpen]);

  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Search Input Area */}
      <div className="flex items-center bg-white rounded-full shadow-sm border border-green-100 overflow-hidden focus-within:ring-2 focus-within:ring-green-400 transition-all duration-300">
        <input
          type="text"
          placeholder="Search for trees, flowers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="bg-transparent ps-5 pe-2 h-11 w-full outline-none text-gray-700 text-sm"
        />
        <button onClick={handleSearch} className="bg-green-600 hover:bg-green-700 text-white h-11 px-5 flex items-center justify-center transition-all">
          <GoSearch className="text-xl" />
        </button>
      </div>

      {/* Results Popup */}
      {isModalOpen && (
        <div 
          ref={modalRef}
          className="absolute top-14 left-0 w-full lg:w-[480px] bg-white rounded-2xl shadow-2xl border border-gray-100 z-[999] overflow-hidden"
        >
          {/* Header */}
          <div className="p-3 border-b border-gray-100 flex justify-between items-center bg-green-50/30">
            <span className="text-[10px] font-bold text-green-700 uppercase tracking-widest">
              {isLoading ? "Searching..." : `Results: ${products.length} items`}
            </span>
            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors">
              <IoCloseCircleOutline className="text-2xl" />
            </button>
          </div>

          <div className="max-h-[400px] overflow-y-auto p-2 space-y-2 custom-scrollbar">
            {isLoading ? (
              <div className="flex flex-col">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-10 text-gray-400 text-sm italic">No items found.</div>
            ) : (
              products.map((product) => (
                <div
                  key={product._id}
                  onClick={() => handleProductClick(product._id)}
                  className="group flex items-center gap-4 p-2 rounded-xl border border-transparent 
                             hover:bg-green-600 hover:shadow-lg hover:shadow-green-200
                             transition-all duration-300 cursor-pointer"
                >
                  {/* Image Area */}
                  <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100 ring-1 ring-black/5">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>

                  {/* Text Content */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-black truncate group-hover:text-white transition-colors duration-200">
                      {product.name}
                    </h4>
                    <p className="text-[11px] text-black truncate mt-0.5 group-hover:text-green-100 transition-colors duration-200">
                      NatureNest Premium Selection
                    </p>
                  </div>

                  {/* Price Area */}
                  <div className="text-right flex flex-col items-end pr-2">
                    <span className="text-green-600 font-black text-sm group-hover:text-white transition-colors duration-200">
                      ৳{product.price}
                    </span>
                    {product.discountPrice && (
                      <span className="text-[10px] text-black line-through group-hover:text-green-200 transition-colors duration-200">
                        ৳{product.discountPrice + 60}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {!isLoading && products.length > 0 && (
            <div className="p-2 bg-gray-50/50 text-center border-t border-gray-50">
              <p className="text-[9px] text-gray-400 uppercase tracking-widest font-medium italic">Powered by NatureNest AI</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchComponent;