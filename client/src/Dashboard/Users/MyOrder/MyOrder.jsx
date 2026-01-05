import React, { useEffect, useState } from 'react';
import useAuth from '../../../hooks/useAuth';

const MyOrder = () => {
    const { user } = useAuth();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.email) {
            fetch(`https://nature-nest-backend.onrender.com/api/v1/orders?email=${user.email}`)
                .then(res => res.json())
                .then(data => {
                    if (data.success && data.data.length > 0) {
                        // সর্ট করে লেটেস্ট অর্ডারটি নেওয়া
                        const latestOrder = data.data.sort((a, b) =>
                            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                        )[0];
                        setOrder(latestOrder);
                    }
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Order Fetch Error:", err);
                    setLoading(false);
                });
        }
    }, [user?.email]);

    // ২. স্ট্যাটাস ট্র্যাকার লজিক
    const orderStatuses = ['pending', 'paid', 'shipped', 'delivered'];

    // ডিসপ্লে নাম দেখানোর জন্য
    const statusDisplayNames = {
        pending: 'Processing',
        paid: 'Confirmed',
        shipped: 'Shipped',
        delivered: 'Delivered'
    };

    const currentStatus = order?.paymentStatus === 'paid' && order?.orderStatus === 'pending'
        ? 'paid'
        : order?.orderStatus || 'pending';

    const statusIndex = orderStatuses.indexOf(currentStatus.toLowerCase());

    if (loading) return <div className="p-10 text-center font-bold">Loading Order Summary...</div>;
    if (!order) return <div className="p-10 text-center font-bold text-red-500">No recent orders found!</div>;

    return (
        <div className="container mx-auto p-4 lg:mt-20">
            {/* Title */}
            <h3 className="text-3xl font-black mb-6 uppercase text-green-700">Order Summary</h3>

            <div className='grid grid-cols-1 lg:grid-cols-4 gap-6'>
                {/* Order ID Card */}
                <div className="bg-gradient-to-r from-green-50 via-green-100 to-green-50 col-span-1 p-6 rounded-2xl shadow-md border border-green-200">
                    <div className="card">
                        <div className='card-body p-0'>
                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Order ID</h4>
                            <p className="text-lg font-mono font-black text-green-800">#{order.tran_id}</p>
                            <p className="text-gray-600 text-sm mt-2">
                                Placed on: {new Date(order.createdAt).toLocaleDateString('en-GB', {
                                    day: 'numeric', month: 'long', year: 'numeric'
                                })}
                            </p>
                        </div>
                        <div className='card-actions justify-start mt-4'>
                            <p className={`font-bold px-4 py-1 text-xs rounded-full uppercase ${order.paymentStatus === 'paid' ? 'bg-green-200 text-green-700' : 'bg-yellow-200 text-yellow-700'
                                }`}>
                                {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Progress Tracker */}
                <div className="bg-white p-6 col-span-1 lg:col-span-3 rounded-2xl shadow-lg border border-gray-100">
                    <h4 className="text-lg font-bold text-gray-700 mb-6">Track Your Order</h4>
                    <div className="relative flex items-center justify-between mb-10 px-4">
                        {orderStatuses.map((status, index) => (
                            <div key={index} className="flex flex-col items-center z-10">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold transition-all duration-500 ${statusIndex >= index ? 'bg-green-500 shadow-lg scale-110' : 'bg-gray-200'
                                    }`}>
                                    {statusIndex >= index ? '✓' : index + 1}
                                </div>
                                <p className={`text-[10px] lg:text-xs mt-3 font-bold uppercase ${statusIndex >= index ? 'text-green-600' : 'text-gray-400'
                                    }`}>
                                    {statusDisplayNames[status]}
                                </p>
                            </div>
                        ))}
                        {/* Progress Line Background */}
                        <div className="absolute top-5 left-10 right-10 h-1 bg-gray-100 -z-0"></div>
                        {/* Dynamic Progress Line */}
                        <div
                            className="absolute top-5 left-10 h-1 bg-green-500 transition-all duration-700 -z-0"
                            style={{ width: `${(statusIndex / (orderStatuses.length - 1)) * 80}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            {/* Order Items */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border mt-2 border-gray-100 ">

                {/* Total Section */}
                <div className=" pt-6 border-t-2 border-dashed border-gray-100">
                    <div className='flex justify-between'>
                        <h4 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <span className="w-2 h-6 bg-green-500 rounded-full"></span> Your Items
                        </h4>
                        <div className="flex flex-col items-end">
                            <div className="flex gap-10 mb-2">
                                <span className="text-gray-500 font-bold">Subtotal:</span>
                                <span className="font-bold text-gray-800 text-right w-24">Tk {order.totalPrice}</span>
                            </div>
                            <div className="flex gap-10 mb-4">
                                <span className="text-gray-500 font-bold">Delivery Fee:</span>
                                <span className="font-bold text-gray-800 text-right w-24 text-green-600">Free</span>
                            </div>
                            <div className="flex gap-10 py-3 px-6 bg-green-600 rounded-2xl text-white shadow-xl">
                                <h5 className="text-2xl font-black uppercase">Grand Total:</h5>
                                <h5 className="text-2xl font-black">Tk {order.totalPrice}</h5>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {order.products.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-4 border-b border-gray-50 last:border-none hover:bg-gray-50 transition-all rounded-xl">
                            <div className="flex items-center">
                                {/* Product Image - productId থেকে ডাটা আসছে কি না চেক করুন */}
                                <img
                                    src={item.productId?.images?.[0] || item.productId?.image || "https://via.placeholder.com/150"}
                                    alt={item.productName}
                                    className="w-20 h-20 object-cover rounded-xl shadow-sm border border-gray-100"
                                />


                                <div className="ml-6">
                                    <h5 className="font-bold text-gray-800 text-lg">{item.productName}</h5>
                                    <p className="text-sm text-gray-500 font-medium">Unit Price: Tk {item.price}</p>
                                    <p className="text-sm text-green-600 font-bold">Qty: {item.quantity}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xl font-black text-gray-900">Tk {item.price * item.quantity}</p>
                            </div>
                        </div>
                    ))}
                </div>


            </div>
        </div>
    );
};

export default MyOrder;