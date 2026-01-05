import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify'; // Assuming you're using 'react-toastify' for notifications
import useAuth from '../../hooks/useAuth';
import { CartContext } from '../NavBar/CartContext';
import { useNavigate } from 'react-router-dom';

const CartSection = ({ customClass = '' }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userEmail = user?.email;
  console.log(userEmail);
  const { fetchCartData } = useContext(CartContext);
  const [products, setProducts] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);

  // Fetch products from the API based on user email
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/cart/${userEmail}`);
        const result = await response.json();
        console.log(result);
        if (result.success && result.data && Array.isArray(result.data.products)) {
          setProducts(result.data.products);
          console.log(result.data.products);
          setTotalPrice(result.data.totalPrice); // Directly use totalPrice from the response
        } else {
          console.error('Failed to fetch cart data');
          toast.error('Failed to fetch cart data');
        }
      } catch (error) {
        console.error('Error fetching cart data:', error);
        toast.error('Error fetching cart data');
      }
    };

    if (userEmail) {
      fetchProducts();
    }
  }, [userEmail]);

  

  // Function to increase quantity
  const handleIncrease = async (id) => {
    const updatedProducts = products.map((product) =>
      product.productId._id === id ? { ...product, quantity: product.quantity + 1 } : product
    );
    setProducts(updatedProducts);
    setTotalPrice(calculateTotal(updatedProducts));

    // Update the quantity in the backend
    try {
      const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/cart/updateQuantity`, {
        method: 'PATCH',
        body: JSON.stringify({
          userEmail,
          productId: id,
          quantity: updatedProducts.find((prod) => prod.productId._id === id).quantity,
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const result = await response.json();
      if (!result.success) {
        toast.error(result.message || 'Failed to update cart quantity');
      }
    } catch (error) {
      toast.error('Error updating quantity');
    }
  };

  // Function to decrease quantity
  const handleDecrease = async (id) => {
    const updatedProducts = products.map((product) =>
      product.productId._id === id && product.quantity > 1
        ? { ...product, quantity: product.quantity - 1 }
        : product
    );
    setProducts(updatedProducts);
    setTotalPrice(calculateTotal(updatedProducts));

    // Update the quantity in the backend
    try {
      const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/cart/updateQuantity`, {
        method: 'PATCH',
        body: JSON.stringify({
          userEmail,
          productId: id,
          quantity: updatedProducts.find((prod) => prod.productId._id === id).quantity,
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const result = await response.json();
      if (!result.success) {
        toast.error(result.message || 'Failed to update cart quantity');
      }
    } catch (error) {
      toast.error('Error updating quantity');
    }
  };

  //fetch(`https://nature-nest-backend.onrender.com/api/v1/cart/${userEmail}`,

  // Function to remove product from the cart
  const handleRemove = async (productId) => {
    try {
      const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/cart/${userEmail}`, {
        method: 'DELETE',
        body: JSON.stringify({ userEmail, productId }),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      if (result.success) {
        // Update the products state to reflect the removed product
        const updatedProducts = products.filter(product => product.productId._id !== productId);
        setProducts(updatedProducts);
        // Update the total price
        setTotalPrice(updatedProducts.reduce((total, product) => total + product.productId.price * product.quantity, 0));
        fetchCartData(); // Refresh cart data after removing product
        toast.success('Product removed from cart!');
      } else {
        toast.error(result.message || 'Failed to remove product');
      }
    } catch (error) {
      toast.error('Error removing product');
    }
  };



  // Calculate the total price
  const calculateTotal = (products) => {
    return products.reduce(
      (total, product) => total + product.productId.price * product.quantity,
      0
    );
  };


  const handleConfirmOrder = () => {
    if (products.length === 0) {
      return toast.error("Your cart is empty!");
    }

    // অর্ডার পেজের জন্য ডাটা ফরম্যাট করা
    const checkoutData = products.map((item) => ({
      id: item.productId._id,
      name: item.productId.name,
      price: item.productId.price,
      quantity: item.quantity,
      imageUrl: item.productId.images[0]
    }));

    // লোকাল স্টোরেজে সেভ করা (যাতে রিফ্রেশ করলেও ডাটা না যায়)
    localStorage.setItem('checkoutItems', JSON.stringify(checkoutData));
    localStorage.setItem('checkoutEmail', userEmail || "");

    toast.success('Order confirmed successfully');
    navigate('/order'); // এখন নেভিগেট করুন
  };

  return (
    <div className={`container z-30 relative max-w-7xl mx-auto space-x-2 p-4 ${customClass}`}>
      <h3 className="font-bold text-lg mb-4 text-center lg:text-left">Product details</h3>

      {/* Product Cards */}
      <div className=" grid grid-cols-2 gap-4 ">
        {products.map((product) => (
          <div
            key={product.productId._id}
            className="bg-white rounded-xl shadow-lg pe-4 p-1  flex flex-row lg:flex-row justify-between items-center relative mt-4 "
          >
            {/* Product Image */}
            <img
              src={product.productId.images[0]} // Assuming the first image is the main one
              alt={product.productId.name}
              className="w-48 h-32 mb- lg:mb-0 object-cover rounded-md transition-transform transform hover:scale-105"
            />

            {/* Product Info */}
            <div className="ps-2 lg:text-left lg:flex-1 lg:ml-6">
              <h4 className="font-bold lg:text-xl text-sm mb-1 text-gray-900">{product.productId.name}</h4>
              <p className="text-gray-500 lg:text-lg text-sm">Tk {product.productId.price}</p>
            </div>

            {/* Quantity Control */}
            <div className="flex lg:flex-row md:flex-row flex-row items-center mt-4 lg:mt-0">
              <button
                onClick={() => handleDecrease(product.productId._id)}
                className="px-3 py-1 bg-gray-200 rounded-l-lg hover:bg-gray-300 text-gray-700 transition-colors"
              >
                -
              </button>
              <span className="mx-2 text-xl font-semibold">{product.quantity}</span>
              <button
                onClick={() => handleIncrease(product.productId._id)}
                className="px-3 py-1 bg-gray-200 rounded-r-lg hover:bg-gray-300 text-gray-700 transition-colors"
              >
                +
              </button>
            </div>

            {/* Price and Remove */}
            <div className="flex flex-col items-center lg:items-end mt-4 lg:mt-0 lg:w-28 lg:ps-0 md:ps-0 ps-6">
              <p className="font-bold text-lg text-green-600">
                Tk {product.productId.price * product.quantity}
              </p>
              <button
                onClick={() => handleRemove(product.productId._id)}
                className="text-red-500 hover:text-red-600 text-sm mt-2 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Total Section */}
      <div className="sticky bottom-0 bg-white p-4 rounded-lg shadow-lg mt- text-right">
        <p className="font-xl text-sm text-gray-800">
          Total: <span className="font-black text-2xl px-2">{totalPrice}</span> TAKA
        </p>
        <button
          onClick={handleConfirmOrder}
          className="bg-green-600 text-white py-3 px-6 mt-4 rounded-lg w-full transition-transform transform hover:scale-105"
        >
          Confirm your Order Tk {totalPrice}
        </button>
      </div>
    </div>
  );
};

export default CartSection;
