import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { RiRefreshLine } from 'react-icons/ri';
import { FaShoppingBag, FaMoneyBillWave } from 'react-icons/fa';
import { FaCheckCircle, FaClock, FaTruck, FaBoxOpen, FaTimesCircle, FaMoneyCheckAlt, FaExclamationCircle } from 'react-icons/fa';
import InvoiceTemplate from '../../../Components/Utilities/InvoiceTemplate';
import { useReactToPrint } from 'react-to-print';

const OrderDashboard = () => {
    // Orders State
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);

    // Filter States
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    // Sorting State
    const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
    const [loading, setLoading] = useState(false);
    // Delete Confirmation Modal State
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [pendingItem, setPendingItem] = useState(null); // To store the item pending deletion

    // Invoice Print Ref
    const contentRef = useRef(null);
    const [printData, setPrintData] = useState(null);

    const handlePrint = useReactToPrint({
        contentRef,
        documentTitle: `Invoice_${printData?.tran_id || 'order'}`,
    });

    useEffect(() => {
        setLoading(true);
        fetch("https://nature-nest-backend.onrender.com/api/v1/orders")
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    setOrders(data.data);
                }
                setLoading(false);
            })
            .catch(error => console.error("Error fetching orders:", error));
        setLoading(false);
    }, []);

    const fetchOrders = () => {
        setLoading(true);
        fetch("https://nature-nest-backend.onrender.com/api/v1/orders")
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    setOrders(data.data);
                }
                setLoading(false);
            })
            .catch(error => {
                console.error("Error:", error);
                setLoading(false);
            });
    };

    // length based stats
    const totalOrders = orders.length;
    // Payment Status Counts
    const paidCount = orders.filter(o => o.paymentStatus === 'paid').length;
    const paymentPendingCount = orders.filter(o => o.paymentStatus === 'pending').length;

    // Order Status Counts
    const pendingOrderCount = orders.filter(o => o.orderStatus === 'pending').length;
    const confirmedCount = orders.filter(o => o.orderStatus === 'confirmed').length;
    const shippedCount = orders.filter(o => o.orderStatus === 'shipped').length;
    const deliveredCount = orders.filter(o => o.orderStatus === 'delivered').length;
    const cancelledCount = orders.filter(o => o.orderStatus === 'cancelled').length;

    // ২. ফিল্টারিং এবং সর্টিং লজিক
// ২. ফিল্টারিং এবং সর্টিং লজিক (Updated for safety)
const filteredOrders = orders
    .filter(order => {
        if (!order) return false; // সেফটি গার্ড

        const search = searchTerm.toLowerCase();
        const matchesSearch =
            order.tran_id?.toLowerCase().includes(search) ||
            order.name?.toLowerCase().includes(search) ||
            order.phone?.includes(search);

        const matchesStatus = statusFilter === "all" || order.orderStatus === statusFilter;
        // Optional chaining (?.) ব্যবহার করা হয়েছে
        const matchesPayment = paymentFilter === "all" || order.paymentStatus?.toLowerCase() === paymentFilter;

        const matchesMinPrice = minPrice === "" || order.totalPrice >= Number(minPrice);
        const matchesMaxPrice = maxPrice === "" || order.totalPrice <= Number(maxPrice);

        // সেফ ডেট চেক
        let matchesDate = true;
        if (startDate !== "" || endDate !== "") {
            if (!order.createdAt) {
                matchesDate = false;
            } else {
                const dateObj = new Date(order.createdAt);
                if (isNaN(dateObj.getTime())) {
                    matchesDate = false;
                } else {
                    const orderDate = dateObj.toISOString().split('T')[0];
                    const matchesStartDate = startDate === "" || orderDate >= startDate;
                    const matchesEndDate = endDate === "" || orderDate <= endDate;
                    matchesDate = matchesStartDate && matchesEndDate;
                }
            }
        }

        return matchesSearch && matchesStatus && matchesPayment && matchesMinPrice && matchesMaxPrice && matchesDate;
    }).sort((a, b) => {
            // ডাইনামিক সর্টিং লজিক (Newest vs Oldest)
            const dateA = new Date(a[sortConfig.key]).getTime();
            const dateB = new Date(b[sortConfig.key]).getTime();

            if (sortConfig.direction === 'asc') {
                return dateA - dateB; // Oldest first
            } else {
                return dateB - dateA; // Newest first
            }
        });

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/orders/update-status/${orderId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderStatus: newStatus })
            });
            const data = await response.json();
            if (data.success) {
                toast.success("Status updated successfully");
                setOrders(orders.map(order => order._id === orderId ? { ...order, orderStatus: newStatus } : order));
            }
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const handleSendToSteadfast = async (orderId) => {
        try {
            const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/orders/push-to-steadfast/${orderId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Order Shipped and Status Updated!");

                setOrders((prevOrders) =>
                    prevOrders.map((order) =>
                        order._id === orderId
                            ? { ...order, orderStatus: 'shipped' }
                            : order
                    )
                );

                console.log("Response Data:", data);
            } else {
                toast.error(data.message || "Something went wrong");
            }
        } catch (error) {
            console.error("Connection Error:", error);
            toast.error("Steadfast connection error");
        }
    };

    const formatAddress = (address) => {
        if (!address) return "N/A";
        const words = address.split(' ');
        if (words.length <= 2) return address;
        const firstPart = words.slice(0, 2).join(' ');
        const secondPart = words.slice(2).join(' ');
        return <>{firstPart}<br /><span className="text-gray-500">{secondPart}</span></>;
    };

    const getStatusStyles = (status) => {
        const s = status?.toLowerCase();
        switch (s) {
            case 'pending': return 'bg-amber-50 text-amber-700 border-amber-200';
            case 'paid':
            case 'delivered': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'confirmed': return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'shipped': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
            case 'cancelled':
            case 'returned':
            case 'failed': return 'bg-rose-50 text-rose-700 border-rose-200';
            case 'on-hold':
            case 'hold': return 'bg-orange-50 text-orange-700 border-orange-200';
            default: return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    const clearFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");
        setPaymentFilter("all");
        setMinPrice("");
        setMaxPrice("");
        setStartDate("");
        setEndDate("");
        setSortConfig({ key: 'createdAt', direction: 'desc' });
    };



    const triggerDeleteConfirm = (orderId, productId, itemPrice, itemQuantity) => {
        setPendingItem({ orderId, productId, itemPrice, itemQuantity });
        setShowDeleteConfirm(true);
    };


const confirmDelete = async () => {
    if (!pendingItem) return;
    const { orderId, productId } = pendingItem;

    try {
        const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/orders/remove-item/${orderId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId })
        });

        const result = await response.json();

        if (result.success) {
            // আপনার ব্যাকএন্ড যদি ডাটা এভাবে পাঠায়: result.data = { orderDeleted: false, data: updatedOrder }
            const serverResponse = result.data; 

            if (serverResponse.orderDeleted) {
                toast.success("Order deleted as it had no items left!");
                setOrders(prev => prev.filter(o => o._id !== orderId)); 
                setSelectedOrder(null); // পুরো অর্ডার হাওয়া, তাই মডাল বন্ধ
            } 
            else {
                const updatedOrder = serverResponse.data; // এটিই নতুন ডাটাবেজ অবজেক্ট
                
                toast.success("Item removed successfully!");
                
                // ১. মেইন লিস্ট আপডেট (রিলোড ছাড়াই টেবিল ঠিক হবে)
                setOrders(prev => 
                    prev.map(order => order._id === orderId ? updatedOrder : order)
                );

                // ২. মডাল আপডেট (যাতে মডাল খালি না হয়ে যায়)
                setSelectedOrder(updatedOrder); 
            }

            setShowDeleteConfirm(false);
            setPendingItem(null);
        } else {
            toast.error(result.message || "Failed to remove item");
        }
    } catch (error) {
        console.error("Delete Error:", error);
        toast.error("Network error! Please check console.");
    }
};
    return (
        <div className="p-4  min-h-screen">
            <div className='flex justify-between items-center'>
                <div><h2 className="text-3xl  font-black uppercase mb-6 text-gray-800">Order Management</h2></div>
                <div className="flex flex-col gap-4 mb-8">
                    {/* Row 1: Refresh Button & Order Status Counters */}
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={fetchOrders}
                            disabled={loading}
                            className={`p-2 bg-green-600 border border-gray-200 rounded-xl shadow-sm hover:bg-slate-50 transition-all flex items-center justify-center group ${loading ? 'cursor-not-allowed' : 'active:scale-95'}`}
                        >
                            <RiRefreshLine className={`text-2xl text-white group-hover:text-green-600 ${loading ? 'animate-spin text-green-600' : ''}`} />
                        </button>

                        {/* Order Status Badges */}
                        <div className="flex bg-amber-500 items-center gap-2 text-white px-4 py-1.5 rounded-full text-[14px] font-black uppercase tracking-wider shadow-sm border-2 border-white">
                            <FaClock /> Pending: {pendingOrderCount}
                        </div>
                        <div className="flex bg-blue-500 items-center gap-2 text-white px-4 py-1.5 rounded-full text-[14px] font-black uppercase tracking-wider shadow-sm border-2 border-white">
                            <FaCheckCircle /> Confirmed: {confirmedCount}
                        </div>
                        <div className="flex bg-indigo-500 items-center gap-2 text-white px-4 py-1.5 rounded-full text-[14px] font-black uppercase tracking-wider shadow-sm border-2 border-white">
                            <FaTruck /> Shipped: {shippedCount}
                        </div>
                        <div className="flex bg-green-700 items-center gap-2 text-white px-4 py-1.5 rounded-full text-[14px] font-black uppercase tracking-wider shadow-sm border-2 border-white">
                            <FaBoxOpen /> Delivered: {deliveredCount}
                        </div>
                        <div className="flex bg-red-600 items-center gap-2 text-white px-4 py-1.5 rounded-full text-[14px] font-black uppercase tracking-wider shadow-sm border-2 border-white">
                            <FaTimesCircle /> Cancelled: {cancelledCount}
                        </div>
                        <div className="items-center gap-3">
                            <div className="text-[11px] font-bold uppercase text-gray-400 mr-2">Payment Summary:</div>
                            <div className="flex bg-emerald-600 items-center gap-2 text-white px-4 py-1 rounded-full text-[13px] font-black uppercase tracking-wider shadow-sm border border-white">
                                <FaMoneyCheckAlt /> Paid: {paidCount}
                            </div>
                            <div className="flex bg-orange-500 items-center gap-2 text-white px-4 py-1 rounded-full text-[13px] font-black uppercase tracking-wider shadow-sm border border-white">
                                <FaExclamationCircle /> Unpaid: {paymentPendingCount}
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* --- Advanced Filter Section --- */}
            <div className=" p-4  mb-6 space-y-4 bg-green-50 border border-green-200 rounded-lg shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 text-left gap-4">
                    {/* Search Details */}
                    <div className="flex flex-col bg-white px-2 py-4 rounded-lg shadow-xl">
                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1">Search Details</label>
                        <input type="text" placeholder="TXN, Name or Phone..." className="p-2 border border-green-500 bg-green-50 rounded-lg outline-none focus:ring-2 focus:ring-green-500 text-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    </div>

                    {/* Order Status */}
                    <div className="flex flex-col bg-white px-2 py-4 rounded-lg shadow-xl">
                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1">Order Status</label>
                        <select className="p-2 border border-green-500 bg-green-50 rounded-lg outline-none text-sm"
                            value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>

                    {/* New Sorting Dropdown - Date Sort */}
                    <div className="flex flex-col bg-white px-2 py-4 rounded-lg shadow-xl">
                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1">Sort by Date</label>
                        <select
                            className="p-2 border border-green-500 bg-green-50 rounded-lg outline-none text-sm "
                            value={sortConfig.direction}
                            onChange={(e) => setSortConfig({ key: 'createdAt', direction: e.target.value })}
                        >
                            <option value="desc">Newest First (Default)</option>
                            <option value="asc">Oldest First</option>
                        </select>
                    </div>

                    {/* Payment Status */}
                    <div className="flex flex-col bg-white px-2 py-4 rounded-lg shadow-xl">
                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1">Payment Status</label>
                        <select className="p-2 border border-green-500 bg-green-50 rounded-lg outline-none text-sm" value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)}>
                            <option value="all">All Payments</option>
                            <option value="paid">Paid</option>
                            <option value="pending">Pending/COD</option>
                        </select>
                    </div>

                    {/* Price Range */}
                    <div className="flex flex-col bg-white px-2 py-4 rounded-lg shadow-xl">
                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1">Price Range (Min - Max)</label>
                        <div className="flex gap-2">
                            <input type="number" placeholder="Min" className="w-1/2 p-2 border border-green-500 bg-green-50 rounded-lg text-sm outline-none" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
                            <input type="number" placeholder="Max" className="w-1/2 p-2 border border-green-500 bg-green-50 rounded-lg text-sm outline-none" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
                        </div>
                    </div>

                    {/* Date Range */}
                    <div className="flex flex-col md:col-span-2 bg-white px-2 py-4 rounded-lg shadow-xl">
                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1">Date Range (From - To)</label>
                        <div className="flex gap-2">
                            <input type="date" className="w-1/2 p-2 border border-green-500 bg-green-50 rounded-lg text-sm outline-none" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                            <input type="date" className="w-1/2 p-2 border border-green-500 bg-green-50 rounded-lg text-sm outline-none" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                        </div>
                    </div>

                    {/* Clear Button */}
                    <div className="flex items-end  px-2 py-4 rounded-lg">
                        <button onClick={clearFilters} className="w-full bg-red-50 text-red-600 font-bold py-2 rounded-lg border border-red-200 hover:bg-red-100 transition text-sm">Clear All Filters</button>
                    </div>
                </div>
            </div>

            {/* --- Table Section --- */}
            <div className="overflow-x-auto shadow-md border rounded-lg bg-white">
                <table className="table-auto w-full border text-xs sm:text-sm">
                    <thead>
                        <tr className="bg-green-100 text-black uppercase">
                            <th className="px-2 py-3 border">TXN ID</th>
                            <th className="px-2 py-3 border text-left">Customer Info</th>
                            <th className="px-2 py-3 border">Date</th>
                            <th className="px-2 py-3 border">Address</th>
                            <th className="px-2 py-3 border">Payment</th>
                            <th className="px-2 py-3 border">Status</th>
                            <th className="px-2 py-3 border text-red-600">Cash to Collect</th>
                            <th className="px-2 py-3 border">Steadfast</th>
                            <th className="px-2 py-3 border">Print</th>
                            <th className="px-2 py-3 border">Items</th>
                            <th className="px-2 py-3 border text-gray-500">ConsignmentID</th>
                            <th className="px-2 py-3 border text-green-700">Delivery</th>
                            <th className="px-2 py-3 border font-bold">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.length > 0 ? (
                            filteredOrders.map(order => {
                                const isPaid = order.paymentStatus?.toLowerCase() === 'paid';
                                const cashToCollect = isPaid ? 0 : order.totalPrice;

                                return (
                                    <tr key={order._id} className="border-t hover:bg-gray-50 text-center align-middle transition-colors">
                                        <td className="px-2 py-3 font-bold text-green-700">#{order.tran_id}</td>
                                        <td className="px-2 py-3 text-left">
                                            <div className="font-bold text-gray-800">{order.name}</div>
                                            <div className="text-gray-600 font-medium">{order.phone}</div>
                                            <div className="text-[10px] text-gray-400">{order.email}</div>
                                        </td>
                                        <td className="px-2 py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                                        <td className="px-2 py-3 text-center leading-tight min-w-[140px]">{formatAddress(order.address)}</td>
                                        <td className="px-2 py-3">
                                            <span className={`font-bold ${isPaid ? 'bg-green-600 uppercase px-2 py-0.5 text-white rounded-full' : 'text-red-600 uppercase px-2 py-0.5 rounded-full'}`}>{order.paymentStatus}</span>
                                            <div className="text-[9px] text-gray-600 font-bold uppercase">{order.paymentMethod}</div>
                                        </td>
                                        <td className="px-2 py-3">
                                            <select value={order.orderStatus} onChange={(e) => handleStatusUpdate(order._id, e.target.value)} className={`border rounded-full p-1 px-3 text-[12px] font-bold outline-none cursor-pointer ${getStatusStyles(order.orderStatus)}`}>
                                                <option value="pending" className="bg-white text-black">Pending</option>
                                                <option value="confirmed" className="bg-white text-black">Confirmed</option>
                                                <option value="shipped" className="bg-white text-black">Shipped</option>
                                                <option value="delivered" className="bg-white text-black">Delivered</option>
                                                <option value="on-hold" className="bg-white text-black">On Hold</option>
                                                <option value="returned" className="bg-white text-black">Returned</option>
                                                <option value="cancelled" className="bg-white text-black">Cancelled</option>
                                            </select>
                                        </td>
                                        <td className="px-2 py-3 font-black text-gray-800 text-sm">{cashToCollect}</td>
                                        <td className="px-2 py-3"><button onClick={() => handleSendToSteadfast(order._id)} className="bg-green-600 text-white px-2 py-1 rounded text-[10px] font-bold shadow-sm active:scale-95 transition">Send</button></td>
                                        <td className="px-2 py-3">
                                            <button
                                                onClick={() => {
                                                    setPrintData(order);
                                                    setTimeout(() => handlePrint(), 100);
                                                }}
                                                className="bg-yellow-400 px-2 py-1 rounded text-[10px] font-bold hover:bg-yellow-500 transition active:scale-95"
                                            >
                                                Invoice
                                            </button>
                                        </td>                                        <td className="px-2 py-3"><button onClick={() => setSelectedOrder(order)} className="bg-purple-600 text-white px-2 py-1 rounded text-[10px] font-bold hover:bg-purple-700 transition">View</button></td>
                                        <td className="px-3 py-4 text-center">
                                            {order.trackingCode ? (
                                                <div className="flex flex-col items-center">
                                                    <span className="text-[10px] font-mono text-gray-700 bg-gray-100 px-1 rounded">
                                                        {order.trackingCode}
                                                    </span>
                                                    <a
                                                        href={`https://steadfast.com.bd/t/${order.trackingCode}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-[9px] text-blue-600 hover:underline mt-1 font-semibold"
                                                    >
                                                        Track Order
                                                    </a>
                                                </div>
                                            ) : (
                                                <span className="text-[10px] text-gray-400 italic">Not Shipped Yet</span>
                                            )}
                                        </td>
                                        <td className="px-2 py-3"><span className={`px-2 py-1 rounded-full text-[12px] font-bold border ${getStatusStyles(order.orderStatus || 'Pending')}`}>{order.orderStatus?.toUpperCase() || 'PENDING'}</span></td>
                                        <td className="px-2 py-3 font-black text-sm">{order.totalPrice}</td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr><td colSpan="13" className="p-10 text-center text-gray-400 font-bold">No orders found matching your filters!</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* --- Modal Section --- */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                    <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-4 border-b pb-2">
                            <div>
                                <h3 className="text-xl font-bold uppercase text-gray-800">Order Items</h3>
                                <p className="text-[10px] text-gray-400">Order ID: {selectedOrder.tran_id}</p>
                            </div>
                            <button onClick={() => setSelectedOrder(null)} className="text-3xl text-gray-400 hover:text-black transition">&times;</button>
                        </div>

                        <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                            {selectedOrder.products?.length > 0 ? (
                                selectedOrder.products.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center bg-gray-50 p-2 rounded border border-gray-100 shadow-sm group">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={item.productId?.images?.[0] || "https://via.placeholder.com/40"}
                                                alt=""
                                                className="w-10 h-10 object-cover rounded shadow-sm border"
                                            />
                                            <div>
                                                <p className="font-bold text-xs text-gray-800">{item.productName}</p>
                                                <p className="text-[10px] text-gray-500">{item.price} x {item.quantity}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <span className="font-bold text-sm text-gray-900">{item.price * item.quantity}</span>

                                            {/* অ্যাডমিন ক্যানসেল বাটন */}
                                            <button
                                                onClick={() => triggerDeleteConfirm(selectedOrder._id, item.productId?._id, item.price, item.quantity)}
                                                className="text-red-500 hover:text-red-700 p-1 bg-red-50 rounded-full transition-all active:scale-90"
                                                title="Cancel this item"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-gray-400 py-4 font-bold">No products in this order!</p>
                            )}
                        </div>

                        <div className="mt-6 flex justify-between items-center font-black border-t pt-2 text-green-800">
                            <span>Grand Total:</span>
                            <span className="text-lg text-green-900">৳ {selectedOrder.totalPrice}</span>
                        </div>

                        <button
                            onClick={() => setSelectedOrder(null)}
                            className="w-full mt-4 bg-green-700 text-white py-2 rounded font-bold uppercase text-xs tracking-wider shadow-md hover:bg-green-800 transition"
                        >
                            Close Details
                        </button>
                    </div>
                </div>
            )}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[60] p-4">
                    <div className="bg-white p-6 rounded-2xl w-full max-w-xs shadow-2xl animate-in zoom-in duration-200 text-center">
                        <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FaTimesCircle className="text-red-500 text-3xl" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-800">Are you sure?</h3>
                        <p className="text-sm text-gray-500 mb-6">Do you really want to remove this item? This action cannot be undone.</p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200 transition"
                            >
                                No, Keep
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition"
                            >
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Invoice Template for Printing */}
            <div style={{ display: 'none' }}>
                <InvoiceTemplate ref={contentRef} order={printData} />
            </div>

        </div>
    );
};

export default OrderDashboard;