import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
const bdDistricts = [
    "Bagerhat", "Bandarban", "Barguna", "Barisal", "Bhola", "Bogra", "Brahmanbaria", "Chandpur", "Chittagong", "Chuadanga", "Comilla", "Cox's Bazar", "Dhaka", "Dinajpur", "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jessore", "Jhalokati", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj", "Narsingdi", "Natore", "Nawabganj", "Netrakona", "Nilphamari", "Noakhali", "Pabna", "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati", "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail", "Thakurgaon"
];



const OrderSection = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const dropdownRef = useRef(null);
    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [dbSettings, setDbSettings] = useState(null);
    const [deliveryCharge, setDeliveryCharge] = useState(0);


    useEffect(() => {
        fetch('https://nature-nest-backend.onrender.com/api/v1/delivery-settings')
            .then(res => res.json())
            .then(data => {
                if (data.success) setDbSettings(data.data);
            });
    }, []);

    // ১. স্টেট ডিক্লেয়ারেশন (সরাসরি লোকাল স্টোরেজ চেক করবে)
    const [products, setProducts] = useState(() => {
        const savedProducts = localStorage.getItem('checkoutItems');
        return location.state?.products || (savedProducts ? JSON.parse(savedProducts) : []);
    });

    const [userEmail, setUserEmail] = useState(() => {
        const savedEmail = localStorage.getItem('checkoutEmail');
        return location.state?.email || savedEmail || "";
    });

    const [billingDetails, setBillingDetails] = useState({
        name: '',
        phone: '',
        address: '',
        district: '',
        subDistrict: '',
    });

    const handleRemoveItem = (id) => {
        const updatedProducts = products.filter(item => (item._id || item.id) !== id);
        setProducts(updatedProducts);

        // লোকাল স্টোরেজ আপডেট করা যাতে রিফ্রেশ করলে ফিরে না আসে
        localStorage.setItem('checkoutItems', JSON.stringify(updatedProducts));

        toast.error("Item removed from order");

        // যদি সব আইটেম রিমুভ হয়ে যায়, তবে শপে পাঠিয়ে দেওয়া
        if (updatedProducts.length === 0) {
            localStorage.removeItem('checkoutItems');
            navigate('/');
        }
    };

    // ৩. যদি ডাটা একেবারেই না থাকে তবে ইউজারকে শপে পাঠানো
    if (products.length === 0) {
        return (
            <div className="text-center mt-20">
                <h2 className="text-xl mb-4">Your cart is empty!</h2>
                <button
                    onClick={() => navigate('/')}
                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                    Back to Shop
                </button>
            </div>
        );
    }

    const [searchTerm, setSearchTerm] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    // ২. ড্রপডাউনের বাইরে ক্লিক করলে সেটি বন্ধ করার লজিক
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setBillingDetails({ ...billingDetails, [name]: value });
    };

    const selectDistrict = (dist) => {
        setBillingDetails({ ...billingDetails, district: dist });
        setSearchTerm(dist);
        setIsOpen(false);


        if (dbSettings) {
            const charge = dist === dbSettings.insideDistrictName
                ? dbSettings.insideDistrictPrice
                : dbSettings.outsideDistrictPrice;
            setDeliveryCharge(charge);
        }
    };

    const filteredDistricts = bdDistricts.filter(dist =>
        dist.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const calculateTotal = () => products.reduce((t, p) => t + p.price * p.quantity, 0);

    const handlesSubmit = async (e) => {
        e.preventDefault();

        if (!billingDetails.name || !billingDetails.phone || !billingDetails.address) {
            return toast.error("Please provide all shipping information!");
        }

        const orderData = {
            email: userEmail,
            name: billingDetails.name,
            phone: billingDetails.phone,
            address: `${billingDetails.address}, ${billingDetails.subDistrict}, ${billingDetails.district}`,
            paymentMethod: paymentMethod,
            products: products.map(p => ({
                productId: p._id || p.id,
                quantity: p.quantity
            }))
        };

        try {
            const response = await fetch('https://nature-nest-backend.onrender.com/api/v1/orders/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });

            const data = await response.json();

            if (data.success) {
                // ১. লোকাল স্টোরেজ ক্লিয়ার করা
                localStorage.removeItem('checkoutItems');
                localStorage.removeItem('checkoutEmail');

                // ২. লজিক চেক (অনলাইন নাকি ক্যাশ অন)
                if (paymentMethod === 'online' && data.data.url) {
                    // SSLCommerz পেমেন্ট গেটওয়েতে রিডাইরেক্ট করা
                    window.location.replace(data.data.url);
                } else {
                    // সরাসরি সাকসেস পেজে নিয়ে যাওয়া (ক্যাশ অন ডেলিভারি)
                    toast.success("Order placed successfully with Cash on Delivery!");
                    navigate(`/payment/success/${data.data.order.tran_id}`);
                }
            } else {
                toast.error(data.message || "Order failed!");
            }
        } catch (error) {
            toast.error("Server connection failed!");
        }
    };

    return (
        <div className="container max-w-7xl mx-auto p-4 z-10 relative">
            <h2 className="text-center text-2xl font-bold mb-8">Checkout</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Billing Form */}
                <div className="space-y-4">
                    <h3 className="text-xl font-semibold border-b pb-2">Shipping Information</h3>
                    <input name="name" onChange={handleInputChange} className="w-full p-3 border rounded focus:outline-green-600" placeholder="Full Name *" required />
                    <input name="phone" onChange={handleInputChange} className="w-full p-3 border rounded focus:outline-green-600" placeholder="Mobile Number *" required />
                    <div className="grid grid-cols-2 gap-4">
                        <div className="relative" ref={dropdownRef}>
                            <input
                                type="text"
                                value={searchTerm || billingDetails.district}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setIsOpen(true);
                                }}
                                onFocus={() => setIsOpen(true)}
                                className="w-full p-3 border rounded focus:outline-green-600 bg-white"
                                placeholder="Search District *"
                                required
                            />
                            {isOpen && (
                                <ul className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                                    {filteredDistricts.length > 0 ? (
                                        filteredDistricts.map((dist) => (
                                            <li
                                                key={dist}
                                                onClick={() => selectDistrict(dist)}

                                                className="p-3 hover:bg-green-50 cursor-pointer border-b last:border-0 text-gray-700 transition-colors"
                                            >
                                                {dist}
                                            </li>
                                        ))
                                    ) : (
                                        <li className="p-3 text-gray-400 italic">No district found</li>
                                    )}
                                </ul>
                            )}
                        </div>
                        <input name="subDistrict" onChange={handleInputChange} className="p-3 border rounded focus:outline-green-600" placeholder="Sub-district *" />
                    </div>
                    <textarea name="address" onChange={handleInputChange} className="w-full p-3 border rounded h-32 focus:outline-green-600" placeholder="Full Street Address *"></textarea>
                </div>

                {/* Order Summary */}
                <div className="bg-gray-50 p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-xl font-semibold mb-4">Order Summary</h3>
                    {/* পেমেন্ট মেথড সিলেকশন */}
                    <div className="mt-6 p-4 bg-white border rounded-xl shadow-sm">
                        <h3 className="font-bold mb-3 text-gray-700">Select Payment Method</h3>
                        <div className="grid grid-cols-2 gap-4">
                            {/* Cash on Delivery */}
                            <label className={`cursor-pointer border-2 p-3 rounded-lg flex flex-col items-center transition-all ${paymentMethod === 'cod' ? 'border-green-600 bg-green-50' : 'border-gray-200'}`}>
                                <input
                                    type="radio"
                                    name="payment"
                                    className="hidden"
                                    value="cod"
                                    checked={paymentMethod === 'cod'}
                                    onChange={() => setPaymentMethod('cod')}
                                />
                                <span className="font-bold text-sm">Cash on Delivery</span>
                                <span className="text-[10px] text-gray-500">Pay when you receive</span>
                            </label>

                            {/* Online Payment */}
                            <label className={`cursor-pointer border-2 p-3 rounded-lg flex flex-col items-center transition-all ${paymentMethod === 'online' ? 'border-green-600 bg-green-50' : 'border-gray-200'}`}>
                                <input
                                    type="radio"
                                    name="payment"
                                    className="hidden"
                                    value="online"
                                    checked={paymentMethod === 'online'}
                                    onChange={() => setPaymentMethod('online')}
                                />
                                <span className="font-bold text-sm">Pay Online Now</span>
                                <span className="text-[10px] text-gray-500">SSLCommerz (Safe)</span>
                            </label>
                        </div>
                    </div>
                    <div className="divide-y max-h-96 overflow-y-auto pr-2">
                        {products.map((item) => (
                            <div key={item._id || item.id} className="py-4 flex justify-between items-center">

                                <div className="flex items-center gap-3">
                                    {/* ক্রস বাটন - ২. এখানে রিমুভ লজিক যোগ করা হয়েছে */}
                                    <button
                                        onClick={() => handleRemoveItem(item._id || item.id)}
                                        className="text-red-400 hover:text-red-600 font-bold transition-colors text-lg pr-2"
                                        title="Remove item"
                                    >
                                        ✕
                                    </button>
                                    <img
                                        src={item.imageUrl || "https://via.placeholder.com/50"}
                                        alt={item.name}
                                        className="w-14 h-14 object-cover rounded-lg border border-gray-200 shadow-sm bg-white"
                                    />

                                    <p className="font-medium text-gray-800">{item.name}</p>
                                    <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                                </div>
                                <p className="font-semibold text-gray-900">Tk {item.price * item.quantity}</p>
                            </div>
                        ))}
                    </div>
                    <div className="border-t mt-4 pt-4 space-y-2">
                        <div className="flex justify-between text-gray-600">
                            <span>Subtotal:</span>
                            <span>Tk {calculateTotal()}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                            <span>Delivery Charge:</span>
                            <span className="font-medium text-green-700">
                                {billingDetails.district ? `Tk ${deliveryCharge}` : 'Select District First'}
                            </span>
                        </div>

                        {/* Final Total */}
                        <div className="flex justify-between text-xl font-bold text-green-800 border-t pt-2 mt-2">
                            <span>Total:</span>
                            <span>Tk {calculateTotal() + deliveryCharge}</span>
                        </div>
                    </div>
                    <button
                        onClick={handlesSubmit}
                        className="w-full bg-green-700 text-white font-bold py-4 rounded-lg mt-6 hover:bg-green-800 transition-all shadow-md active:scale-95"
                    >
                        Confirm & Proceed to Payment
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OrderSection;