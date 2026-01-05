// src/SingleProduct.js
import React, { useState, useEffect, useContext } from 'react';
import { toast } from "sonner";
import { useNavigate, useParams } from 'react-router-dom';
import ProductDescription from './ProductDescription';
import RelatedProducts from './RelatedProducts';
import CustomerReviews from './CustomerReview';
import SideImage from '../Utilities/ImageColumn/SideImage';
import { FaFacebook, FaInstagram, FaLinkedin } from 'react-icons/fa';
import img4 from '/Assets/icons/Gmail_Logo_512px.png';
import { image1, image2 } from '../Utilities/ImageColumn/Image';
import FirstImage from '../Utilities/ImageColumn/FirstImage';
import { Link } from 'react-router-dom';
import useFetchProduct from '../../hooks/useFetchProduct';
import { CartContext } from '../NavBar/CartContext';
import { AuthContext } from '../../providers/AuthProvider';

const SingleProduct = () => {
    const { user } = useContext(AuthContext);
    const { id } = useParams(); // Get the product ID from the URL
    const { fetchCartData } = useContext(CartContext);
    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0); // State to track selected image
    const navigate = useNavigate();


    useEffect(() => {
        // Fetch product data from API
        const fetchProduct = async () => {
            try {
                const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/products/${id}`);
                const data = await response.json();
                setProduct(data.data);
            } catch (error) {
                console.error('Error fetching product:', error);
            }
        };

        fetchProduct();
    }, [id]);

    const handleQuantityChange = (type) => {
        setQuantity((prev) =>
            type === 'increment' ? prev + 1 : prev > 1 ? prev - 1 : prev
        );
    };




    if (!product) {
        return <div>Loading...</div>;
    }

const handleAddToCart = async (productId) => {
    try {
        const userEmail = user?.email;
        console.log('User email:', userEmail);

        if (!userEmail) {
            toast.error("User email is not available. Please login.");
            return;
        }

        const response = await fetch("https://nature-nest-backend.onrender.com/api/v1/cart/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ userEmail, productId, quantity: 1 }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to add product to cart: ${errorText}`);
        }

        const result = await response.json();
        console.log("Server Response:", result);

        // --- লজিক ফিক্স: ডাটাবেজে অলরেডি আছে কি না তা আগে চেক করা ---
        if (result.data === "Product is already in your cart!") {
            // Sonner লাইব্রেরিতে .warn হয় না, .warning ব্যবহার করতে হয়
            toast.warning("This item is already in your cart!"); 
        } 
        // --- যদি সফলভাবে নতুন আইটেম যোগ হয় ---
        else if (result.success === true) {
            console.log("Success! Refreshing Navbar..."); 
            fetchCartData(); // Navbar রিয়েল-টাইম আপডেট করবে
            toast.success("Product added to cart successfully!"); 
        } 
        else {
            toast.error(result.message || "An error occurred.");
        }

    } catch (error) {
        console.error("Error adding product to cart:", error);
        toast.error("An error occurred while adding product to cart.");
    }
};

const handleBuyNow = () => {
    // ১. ডাটা ফরম্যাট তৈরি করা (অ্যারে হিসেবে)
    const orderItem = [{
        id: product._id,
        name: product.name,
        price: product.discountPrice || product.price, // ডিসকাউন্ট প্রাইজ থাকলে সেটা নেবে
        quantity: quantity, // আপনার স্টেট থেকে আসা বর্তমান কোয়ান্টিটি
        imageUrl: product.images && product.images[0] // প্রথম ইমেজটি নেবে
    }];

    // ২. লোকাল স্টোরেজে সেভ করা
    localStorage.setItem('checkoutItems', JSON.stringify(orderItem));
    localStorage.setItem('checkoutEmail', user?.email || "");

    // ৩. অর্ডার পেজে নেভিগেট করা
    navigate('/order');
};

    return (
        <div className="relative">
            <FirstImage
                imageUrl={image1}
                customClass="absolute blur-sm opacity-70 -z-40 top-12 left-0 lg:w-[400px] md:w-[150px] w-[100px] lg:h-[800px] md:h-[150px] h-[100px]"
            />
            <FirstImage
                imageUrl={image2}
                customClass="absolute blur-sm opacity-70 -z-40 -top-16 right-0 lg:w-[350px] md:w-[150px] w-[100px] lg:h-[350px] md:h-[150px] h-[100px]"
            />

            <div className="lg:p-0 md:p-8 p-4 rounded-lg relative z-0 max-w-7xl mx-auto py-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:mt-24">
                <div className="flex flex-col">
                    <div className="group w-full justify-center items-center flex bg-slate-100 overflow-hidden rounded-lg">
                        {/* Check if product.images is defined and has at least one image */}
                        {product.images && product.images.length > 0 ? (
                            <img
                                src={product.images[selectedImageIndex]}
                                alt={product.name}
                                className="w-96 h-96 flex items-center justify-center object-cover transition-transform duration-500 ease-in-out transform group-hover:scale-110"
                            />
                        ) : (
                            <div>No images available</div>
                        )}
                    </div>
                    <div className="flex space-x-4 mt-4 px-6">
                        {/* Map through product.images and display thumbnails */}
                        {product.images && product.images.length > 0 && product.images.map((img, index) => (
                            <img
                                key={index}
                                src={img}
                                alt={`Thumbnail ${index + 1}`}
                                className={`w-20 h-20 object-cover cursor-pointer border rounded-lg ${index === selectedImageIndex ? 'border-blue-500' : 'border-transparent'}`}
                                onClick={() => setSelectedImageIndex(index)}
                            />
                        ))}
                    </div>
                </div>

                <div className="flex flex-col space-y-4">
                    <h1 className="text-2xl font-bold">{product.name}</h1>
                    {/* //<p className='uppercase'>Sub: {product.subcategory}</p> */}
                    <div className='flex justify-between'>
                        <p className="text-gray-500"> Code: {product.productCode}</p>
                        <div className='flex gap-4'>
                            <a href="" className='text-blue-700 text-2xl'><FaFacebook /></a>
                            <a href="" className='text-2xl text-rose-500'><FaInstagram /></a>
                            <a href="" className='text-blue-700 text-2xl'><img className='w-6 h-5' src={img4} alt="" /></a>
                            <a href="" className='text-blue-700 text-2xl'><FaLinkedin /></a>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-4xl font-bold text-green-600"> {product.discountPrice} <small className="text-sm font-semibold text-green-600">Tk</small></span>
                        <span className="line-through text-gray-500"> {product.price} Tk</span>
                    </div>
                    <div className="space-y-4">
                        <p>
                            <span className=" pe-2">Level : </span>
                            <span className='bg-green-200 px-2 py-1 rounded-2xl uppercase font-bold'>{product.level}</span>
                        </p>
                        <p>
                            <span className="">Quantity: </span>
                            {product.quantity}
                        </p>
                        <p>
                            <span className="">Status: </span>
                            <span className="text-green-600 font-bold">{product.status}</span>
                        </p>


                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="font-semibold">Quantity: </span>
                        <div className="flex items-center border rounded-lg">
                            <button
                                onClick={() => handleQuantityChange('decrement')}
                                className="px-3 py-2"
                            >
                                -
                            </button>
                            <span className="px-4">{quantity}</span>
                            <button
                                onClick={() => handleQuantityChange('increment')}
                                className="px-3 py-2"
                            >
                                +
                            </button>
                        </div>
                    </div>
                    <div className="flex space-x-6  mt-12">
                        <button
                            onClick={() => handleAddToCart(product._id)}
                            className="flex-1 bg-green-700 font-bold text-white py-3 rounded-lg">
                            Add to cart
                        </button>
                        <button
                            onClick={handleBuyNow}
                            className="flex-1 text-green-700 border-1 border font-bold border-green-700 py-3 rounded-lg hover:bg-green-700 hover:text-white transition-all duration-300" >
                            Buy now
                        </button>
                    </div>
                </div>
            </div>
            <ProductDescription product={product} />
            <RelatedProducts category={product.category} />
            <CustomerReviews />
            <SideImage />
        </div>
    );
};

export default SingleProduct;
