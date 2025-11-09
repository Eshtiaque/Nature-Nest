import React, { useState, useRef, useEffect } from 'react';
import { GoSearch } from 'react-icons/go';

const SearchComponent = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const modalRef = useRef(null);

  const handleSearch = async () => {
    if (!searchTerm) return;

    setIsLoading(true);
    try {
      const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/products?searchTerm=${searchTerm}`);
      const result = await response.json();
      if (result.success && Array.isArray(result.data)) {
        setProducts(result.data);
        setIsModalOpen(true);
      } else {
        console.error('Failed to fetch search results');
        setProducts([]);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  const handleClickOutside = (event) => {
    if (modalRef.current && !modalRef.current.contains(event.target)) {
      closeModal();
    }
  };

  useEffect(() => {
    if (isModalOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isModalOpen]);

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center">
        <input
          type="text"
          placeholder="Search your choice ..."
          value={searchTerm}
          onChange={handleInputChange}
          className="input input-bordered border-green-500 focus:outline-none focus:border-green-500 lg:pe-36 md:me-34 h-10 w-full"
        />
        <button onClick={handleSearch} className="rounded-lg ms-1 bg-green-600 p-4 py-2 me-8">
          <GoSearch className="text-2xl text-white" />
        </button>
      </div>

      {isLoading && <p>Loading...</p>}

      {/* Modal for displaying search results */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center">
          <div ref={modalRef} className="bg-white rounded-lg shadow-lg p-4 max-w-2xl w-full z-50 relative">
            <button className="absolute top-4 right-4" onClick={closeModal}>
              &times;
            </button>
            <h2 className="text-xl font-bold mb-4">Search Results</h2>
            {products.length === 0 ? (
              <p>No products found</p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {products.map((product) => (
                  <div
                    key={product._id}
                    className="bg-white rounded-xl shadow-lg p-4 cursor-pointer"
                    onClick={() => handleProductClick(product)}
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-32 object-cover rounded-md"
                    />
                    <h4 className="font-bold text-lg mt-2">{product.name}</h4>
                    <p className="text-gray-500">Tk {product.price}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal for displaying selected product details */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center">
          <div ref={modalRef} className="bg-white rounded-lg shadow-lg p-4 max-w-2xl w-full z-50 relative">
            <button className="absolute top-4 right-4" onClick={closeModal}>
              &times;
            </button>
            <h2 className="text-xl font-bold mb-4">{selectedProduct.name}</h2>
            <img
              src={selectedProduct.images[0]}
              alt={selectedProduct.name}
              className="w-full h-64 object-cover rounded-md"
            />
            <p className="mt-4">{selectedProduct.description}</p>
            <p className="text-gray-500 mt-2">Tk {selectedProduct.price}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchComponent;
