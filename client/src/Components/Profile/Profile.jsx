import React, { useEffect, useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { FaBox, FaCheckCircle, FaTruck, FaWallet, FaCamera, FaTimes } from 'react-icons/fa';
import Swal from 'sweetalert2';

const Profile = () => {
    const { user, logOut } = useAuth();
    const [profileData, setProfileData] = useState(null);
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', phone: '', image: '' });

    // ১. ডাটা ফেচিং লজিক (রিলোড দিলেও যেন ডাটাবেজ থেকে ডাটা আনে)
    useEffect(() => {
        const fetchAllData = async () => {
            if (!user?.email) return;

            try {
                const userRes = await fetch((`https://nature-nest-backend.onrender.com/api/v1/users/${user.email.trim()}`));
                const userData = await userRes.json();
                if (userData.success && userData.data) {
                    setProfileData(userData.data);
                    setFormData({
                        name: userData.data.name || '',
                        phone: userData.data.phone || '',
                        image: userData.data.image || ''
                    });
                }

                const orderRes = await fetch(`https://nature-nest-backend.onrender.com/api/v1/orders?email=${user.email.toLowerCase()}`);
                const orderData = await orderRes.json();

                if (orderData.success && orderData.data.length > 0) {
                    const sorted = orderData.data.sort((a, b) =>
                        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                    );
                    setOrders(sorted);
                }
            } catch (error) {
                console.error("Fetch Error:", error);
            }
        };

        fetchAllData();
    }, [user?.email]);

    // ২. ইমেজ আপলোড ফাংশন (ImgBB)
    const uploadImageToImgBB = async (file) => {
        const formDataImg = new FormData();
        formDataImg.append('image', file);

        const apiKey = 'd23f6d59c28d5f1eb526e5d2f6dc56da';
        const url = `https://api.imgbb.com/1/upload?key=${apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            body: formDataImg,
        });
        const data = await response.json();
        return data.data.url;
    };

    // ৩. প্রোফাইল আপডেট হ্যান্ডলার
    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            let imageUrl = formData.image;

            const fileInput = document.getElementById('imageInput');
            if (fileInput && fileInput.files[0]) {
                imageUrl = await uploadImageToImgBB(fileInput.files[0]);
            }

            const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/users/${user.email.toLowerCase()}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    phone: formData.phone,
                    image: imageUrl
                })
            });

            const data = await response.json();
            console.log("সেভ করার পর নতুন ডাটা কি আসছে?:", data.data);
            if (data.success) {
                setProfileData(data.data); // সাথে সাথে স্টেট আপডেট
                setIsModalOpen(false);
                Swal.fire({
                    icon: 'success',
                    title: 'Success!',
                    text: 'Profile updated successfully!',
                    timer: 1500
                });
            }
        } catch (error) {
            console.error("Update Error:", error);
            Swal.fire('Error', 'Failed to update profile', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusStep = (status) => {
        if (!status || typeof status !== 'string') return 0;
        const steps = ['pending', 'paid', 'shipped', 'delivered'];
        const index = steps.indexOf(status.toLowerCase());
        return index === -1 ? 0 : index;
    };

    return (
        <div className="max-w-7xl mx-auto p-8 z-10 relative lg:mt-4">
            <div className="flex flex-col lg:flex-row gap-8">
                {/* প্রোফাইল ইনফো */}
                <div className="lg:w-1/3 text-center lg:text-left">
                    <div className="relative group mx-auto lg:mx-0 w-64 h-64">
                        <img
                            // প্রায়োরিটি: ডাটাবেজ ইমেজ > ফায়ারবেজ ইমেজ
                            src={profileData?.image || user?.photoURL || "https://via.placeholder.com/150"}
                            alt="User"
                            className="w-full h-full rounded-full object-cover shadow-lg mx-auto lg:mx-0 mb-4 border-4 border-green-500"
                        />
                        <div
                            onClick={() => setIsModalOpen(true)}
                            className="absolute bottom-6 right-6 bg-green-600 text-white p-3 rounded-full cursor-pointer shadow-lg hover:bg-green-700 transition"
                        >
                            <FaCamera size={18} />
                        </div>
                    </div>
                    <div className='space-y-3 text-gray-800 mt-4'>
                        {/* প্রায়োরিটি: ডাটাবেজ নাম > ফায়ারবেজ নাম */}
                        <h2 className="text-4xl font-bold text-green-600">
                            {profileData?.name ? profileData.name : (user?.displayName || "Loading...")}
                        </h2>
                        <p className="text-lg">Email: <span className="font-medium text-gray-700">{user?.email}</span></p>
                        <p className="text-lg">Phone: <span className="font-medium text-gray-700">
                            {profileData?.phone ? profileData.phone : "Not Provided"}
                        </span></p>
                    </div>
                    <div className="flex gap-4 justify-center lg:justify-start mt-6">
                        <button onClick={() => setIsModalOpen(true)} className="px-6 py-2 bg-gradient-to-r from-green-400 to-green-600 text-white font-semibold rounded-lg hover:scale-105 transform transition">
                            Edit Profile
                        </button>
                        <button onClick={logOut} className="px-6 py-2 bg-gradient-to-r from-red-400 to-red-600 text-white font-semibold rounded-lg hover:scale-105 transform transition">
                            Logout
                        </button>
                    </div>
                </div>

                {/* ডান দিক (অ্যাড্রেস এবং ট্রানজেকশন হিস্ট্রি) */}
                <div className="lg:w-2/3 bg-white shadow-xl rounded-lg p-8 relative overflow-hidden border border-gray-100">
                    <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent to-green-100 opacity-60 pointer-events-none"></div>

                    <h3 className="text-2xl font-bold text-green-600 relative z-10 mb-4">Last Shipping Details</h3>
                    <div className="border border-gray-200 p-6 rounded-2xl bg-white shadow-inner relative z-10">
                        {orders && orders.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-3 bg-green-50 rounded-xl border border-green-100">
                                    <p className="text-[10px] font-bold text-green-500 uppercase">Recipient Name</p>
                                    <p className="text-gray-800 font-bold text-lg">{orders[0].name || orders[0].cus_name || "N/A"}</p>
                                </div>
                                <div className="p-3 bg-green-50 rounded-xl border border-green-100">
                                    <p className="text-[10px] font-bold text-green-500 uppercase">Contact Number</p>
                                    <p className="text-gray-800 font-bold text-lg">{orders[0].phone || orders[0].cus_phone || "N/A"}</p>
                                </div>
                                <div className="md:col-span-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase">Shipping Address</p>
                                    <p className="text-gray-700 font-medium italic mt-1 leading-relaxed">{orders[0].address || orders[0].cus_add1 || "No address provided"}</p>
                                </div>
                                <div className="md:col-span-2 flex justify-between items-center mt-2 px-2">
                                    <p className="text-xs text-gray-400 font-medium">Order Date: {new Date(orders[0].createdAt).toLocaleString()}</p>
                                    <span className="px-3 py-1 bg-green-100 text-green-700 text-[10px] font-black rounded-full uppercase">Latest Order</span>
                                </div>
                            </div>
                        ) : (
                            <div className="py-8 text-center"><p className="text-gray-400 italic">No recent orders found.</p></div>
                        )}
                    </div>

                    <h3 className="text-2xl font-bold text-green-600 relative z-10 mt-8 mb-4">Transaction History</h3>
                    <div className="space-y-6 relative z-10">
                        {orders.length > 0 ? orders.map((order) => {
                            const currentOrderStatus = order?.orderStatus || 'pending';
                            const currentPaymentStatus = order?.paymentStatus || 'pending';
                            const activeStatus = currentPaymentStatus === 'paid' ? 'paid' : currentOrderStatus;

                            return (
                                <div key={order._id} className="border border-gray-200 p-5 rounded-xl bg-white shadow-sm hover:shadow-md transition-all">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Order ID</p>
                                            <p className="text-sm font-mono font-bold text-green-700">#{order.tran_id}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-black text-gray-800">Tk {order.totalPrice}</p>
                                            <p className="text-xs text-gray-500 font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="relative flex justify-between items-center w-full mt-6 px-2">
                                        <div className="absolute h-1 bg-gray-200 w-[90%] left-[5%] top-1/2 -translate-y-1/2 z-0"></div>
                                        <div className="absolute h-1 bg-green-500 transition-all duration-500 top-1/2 -translate-y-1/2 z-0 left-[5%]" style={{ width: `${(getStatusStep(activeStatus) / 3) * 90}%` }}></div>
                                        <div className="relative z-10 flex flex-col items-center">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusStep(currentPaymentStatus) >= 0 ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}><FaWallet size={12} /></div>
                                            <p className="text-[10px] font-bold mt-1 uppercase text-gray-500">Pending</p>
                                        </div>
                                        <div className="relative z-10 flex flex-col items-center">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentPaymentStatus === 'paid' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}><FaCheckCircle size={12} /></div>
                                            <p className="text-[10px] font-bold mt-1 uppercase text-gray-500">Paid</p>
                                        </div>
                                        <div className="relative z-10 flex flex-col items-center">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${['shipped', 'delivered'].includes(currentOrderStatus.toLowerCase()) ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}><FaTruck size={12} /></div>
                                            <p className="text-[10px] font-bold mt-1 uppercase text-gray-500">Shipped</p>
                                        </div>
                                        <div className="relative z-10 flex flex-col items-center">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentOrderStatus.toLowerCase() === 'delivered' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}><FaBox size={12} /></div>
                                            <p className="text-[10px] font-bold mt-1 uppercase text-gray-500">Delivered</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        }) : (
                            <div className="text-center py-10 border-2 border-dashed border-gray-200 rounded-xl"><p className="text-gray-400 italic font-medium">No transaction history found!</p></div>
                        )}
                    </div>
                </div>
            </div>

            {/* --- Profile Edit Modal --- */}
            {isModalOpen && (
                <div className="fixed inset-0 !z-[9999] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative">
                        <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition"><FaTimes size={20} /></button>
                        <div className="p-8">
                            <h3 className="text-2xl font-bold text-green-600 mb-6">Update Profile</h3>
                            <form onSubmit={handleUpdateProfile} className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase">Full Name</label>
                                    <input type="text" className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-green-500 transition" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase">Phone Number</label>
                                    <input type="text" className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-green-500 transition" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase">Profile Photo</label>
                                    <div className="mt-2 flex items-center gap-4">
                                        <img src={formData.image || user?.photoURL} className="w-12 h-12 rounded-full object-cover border border-green-500" alt="preview" />
                                        <input id="imageInput" type="file" accept="image/*" className="file-input file-input-bordered file-input-success file-input-sm w-full bg-gray-50" onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) setFormData({ ...formData, image: URL.createObjectURL(file) });
                                        }} />
                                    </div>
                                </div>
                                <div className="flex gap-4 mt-8">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-500 font-semibold rounded-lg hover:bg-gray-50 transition">Cancel</button>
                                    <button type="submit" disabled={isLoading} className="flex-1 px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 shadow-md transition disabled:bg-gray-400">
                                        {isLoading ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;