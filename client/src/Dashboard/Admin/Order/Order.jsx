import React, { useState, useEffect } from 'react';

const OrderDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null); // মোডালের জন্য

    useEffect(() => {
        fetch("/order.json")
            .then(response => response.json())
            .then(data => setOrders(data))
            .catch(error => console.error("Error fetching orders:", error));
    }, []);

    // AmountSend ফিল্ড আপডেট করার লজিক (আইডিয়া)
    const handleAmountSendChange = (id, value) => {
        setOrders(orders.map(order => 
            order.id === id ? { ...order, amountToSend: value } : order
        ));
    };

    return (
        <div className="p-4">
            <h2 className="text-3xl font-black uppercase mb-4">Orders</h2>
            <div className="overflow-x-auto">
                <table className="table-auto w-full border text-xs sm:text-sm">
                    <thead>
                        <tr className="bg-gray-200">
                            <th className="px-2 py-2 border">Order</th>
                            <th className="px-2 py-2 border">Date</th>
                            <th className="px-2 py-2 border">Address</th>
                            <th className="px-2 py-2 border">Payment</th>
                            <th className="px-2 py-2 border">Status</th>
                            <th className="px-2 py-2 border">AmountSend</th>
                            <th className="px-2 py-2 border">Steadfast</th>
                            <th className="px-2 py-2 border">Print</th>
                            <th className="px-2 py-2 border">Items</th>
                            <th className="px-2 py-2 border">ConsignmentID</th>
                            <th className="px-2 py-2 border">Delivery</th>
                            <th className="px-2 py-2 border">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders?.map(order => (
                            <tr key={order.id} className="border-t hover:bg-gray-50">
                                <td className="px-2 py-2">
                                    <span className="font-bold">#{order.id}</span><br />
                                    {order.customerName}
                                </td>
                                <td className="px-2 py-2 text-center">{order.time}</td>
                                <td className="px-2 py-2 text-xs">{order.address || "N/A"}</td>
                                <td className="px-2 py-2 text-center">
                                    <span className={`font-bold ${order.paymentStatus === 'Paid' ? 'text-green-600' : 'text-red-500'}`}>
                                        {order.paymentStatus || 'Pending'}
                                    </span>
                                </td>
                                <td className="px-2 py-2 text-center">
                                    <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded text-[10px] font-bold">
                                        {order.status}
                                    </span>
                                </td>
                                
                                {/* AmountSend Field Idea: এখানে ডিফল্টভাবে টোটাল টাকা থাকবে, চাইলে এডিট করা যাবে */}
                                <td className="px-2 py-2 text-center">
                                    <input 
                                        type="number" 
                                        defaultValue={order.total}
                                        onChange={(e) => handleAmountSendChange(order.id, e.target.value)}
                                        className="border rounded px-1 w-20 py-1 text-center" 
                                    />
                                </td>

                                <td className="px-2 py-2 text-center">
                                    <button className="bg-green-600 text-white px-2 py-1 rounded text-xs font-bold">Send</button>
                                </td>
                                <td className="px-2 py-2 text-center">
                                    <button className="bg-yellow-400 px-2 py-1 rounded text-xs font-bold">Print</button>
                                </td>
                                
                                {/* Modal Open Button */}
                                <td className="px-2 py-2 text-center">
                                    <button 
                                        onClick={() => setSelectedOrder(order)}
                                        className="bg-purple-600 text-white px-2 py-1 rounded text-xs font-bold"
                                    >
                                        View
                                    </button>
                                </td>

                                <td className="px-2 py-2 text-center italic">{order.consignmentID || 'N/A'}</td>
                                <td className="px-2 py-2 text-center text-blue-500 font-medium">{order.deliveryStatus || 'Pending'}</td>
                                <td className="px-2 font-black py-2 text-center">৳{order.total}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* --- Product List Modal --- */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-xl">
                        <div className="flex justify-between items-center mb-4 border-b pb-2">
                            <h3 className="text-xl font-bold">Items for Order #{selectedOrder.id}</h3>
                            <button onClick={() => setSelectedOrder(null)} className="text-2xl font-bold">&times;</button>
                        </div>
                        <div className="space-y-3">
                            {selectedOrder.cartItems?.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                                    <div className="flex items-center gap-2">
                                        <img src={item.image} alt="" className="w-10 h-10 object-cover rounded" />
                                        <span>{item.name} <span className="text-xs text-gray-500">x{item.quantity}</span></span>
                                    </div>
                                    <span className="font-bold">৳{item.price * item.quantity}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6 text-right font-black border-t pt-2">
                            Total: ৳{selectedOrder.total}
                        </div>
                        <button 
                            onClick={() => setSelectedOrder(null)}
                            className="w-full mt-4 bg-red-500 text-white py-2 rounded font-bold"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderDashboard;