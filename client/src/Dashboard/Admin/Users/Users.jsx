import React, { useState, useEffect } from 'react';
import { FaSearch, FaMapMarkerAlt, FaPhoneAlt, FaUserShield, FaUserTag, FaWhatsapp, FaPhoneVolume, FaEnvelope } from "react-icons/fa";
import { toast } from 'sonner';
import { RiDeleteBin5Line, RiShoppingCartLine, RiCloseLine, RiRefreshLine } from "react-icons/ri";
import { FaUser } from "react-icons/fa";


const Users = () => {
const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [sortOrder, setSortOrder] = useState("recent");

    const [selectedUser, setSelectedUser] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);

    const API_BASE = "https://nature-nest-backend.onrender.com/api/v1/users";

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await fetch(API_BASE);
                const result = await response.json();
                if (result.success) {
                    setUsers(result.data);
                    setFilteredUsers(result.data);
                }
            } catch (error) {
                console.error("Error fetching users:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

useEffect(() => {
    let results = [...users]; // মেইন ডাটা কপি করে নিলাম

    // ১. সার্চ লজিক (নাম বা ইমেইল দিয়ে)
    results = results.filter(user => {
        const name = user.details?.name?.toLowerCase() || "";
        const email = user.email?.toLowerCase() || "";
        return name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
    });

    // ২. রোল ফিল্টার (Admin বা Customer)
    if (roleFilter !== "all") {
        results = results.filter(user => user.role === roleFilter);
    }

    // ৩. সর্টিং লজিক (Recent বা Old)
    results.sort((a, b) => {
        // মঙ্গোডিবি আইডি (_id) ডিফল্টভাবেই সময় অনুযায়ী থাকে, তাই এটি ব্যবহার করা নিরাপদ
        const valA = a._id;
        const valB = b._id;

        if (sortOrder === "recent") {
            return valB.localeCompare(valA); // নতুন আগে আসবে
        } else {
            return valA.localeCompare(valB); // পুরনো আগে আসবে
        }
    });

    setFilteredUsers(results);
}, [searchTerm, roleFilter, sortOrder, users]);

   const handleRoleChange = async (email, newRole) => {
    try {
        // নতুন এন্ডপয়েন্ট: /change-role/:email
        const response = await fetch(`${API_BASE}/change-role/${email}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: newRole })
        });
        
        const data = await response.json();
        
        if (data.success) {
            toast.success(`User is now an ${newRole}! New ID: ${data.data.id}`);
            fetchUsers();
        } else {
            toast.error(data.message || "Update failed!");
        }
    } catch (error) {
        toast.error("Migration error!");
    }
};

// ৪. ডিলিট বাটন ক্লিক (মোডাল ওপেন)
    const handleDeleteClick = (user) => {
        if (user.role === 'admin') {
            toast.error("Admins cannot be deleted!");
            return;
        }
        setUserToDelete(user);
        setIsDeleteModalOpen(true);
    };

    // ৫. কনফার্ম ডিলিট ফাংশন
    const confirmDelete = async () => {
        const targetEmail = userToDelete?.details?.email || userToDelete?.email;

        if (!targetEmail) {
            toast.error("User email not found!");
            setIsDeleteModalOpen(false);
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/${targetEmail}`, { 
                method: 'DELETE' 
            });

            // ব্যাকএন্ড থেকে সাকসেস মেসেজ আসা মাত্রই নিচের কাজগুলো হবে
            if (response.ok) {
                // ১. সাকসেস টোস্ট
                toast.success("User removed successfully!", { duration: 3000 });

                // ২. লিস্ট থেকে ইউজার সরিয়ে ফেলা (UI Update)
                setUsers((prev) => prev.filter(u => {
                    const uEmail = u.details?.email || u.email;
                    return uEmail?.toLowerCase() !== targetEmail.toLowerCase();
                }));
            } else {
                const data = await response.json().catch(() => ({}));
                toast.error(data.message || "Delete failed on server!");
            }
        } catch (error) {
            console.error("Delete UI Error:", error);
            toast.error("Network error! Server might be slow.");
        } finally {
            // ৩. মোডাল বন্ধ করা (সফল হোক বা এরর হোক)
            setIsDeleteModalOpen(false);
            setUserToDelete(null);
        }
    };
    const calculateTotal = (cart) => {
        return cart?.reduce((total, item) => total + (item.product?.price || 0), 0) || 0;
    };

    // ফেচ ফাংশনটি কম্পোনেন্টের ভেতরে উপরের দিকে রাখুন
const fetchUsers = async () => {
    setLoading(true); // স্পিনার চালু হবে
    try {
        const response = await fetch(API_BASE);
        const result = await response.json();
        if (result.success) {
            setUsers(result.data);
            setFilteredUsers(result.data);
            toast.success("Users list updated!");
        }
    } catch (error) {
        console.error("Error fetching users:", error);
        toast.error("Failed to sync users!");
    } finally {
        setLoading(false); 
    }
};


useEffect(() => {
    fetchUsers();
}, []);

    return (
        <div className="min-h-screen p-4 lg:p-6 ">
            <div className=" mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Users Control</h2>
                    <p className="text-sm text-slate-500 font-medium">Manage permissions and monitor activity</p>
                </div>
                <div className="flex flex-col justify-end sm:flex-row items-center gap-4 w-full md:w-auto">
                    
                    
 <select 
        className="bg-white border-1 border-gray-200 text-[12px] font-bold py-2 px-3 rounded-xl outline-none shadow-sm cursor-pointer focus:ring-1 focus:ring-green-400"
        onChange={(e) => setRoleFilter(e.target.value)}
    >
        <option value="all">ALL ROLES</option>
        <option value="admin">ADMINS</option>
        <option value="customer">CUSTOMERS</option>
    </select>

    {/* সর্ট ড্রপডাউন */}
    <select 
        className="bg-white border-1 border-gray-200 text-[12px] font-bold py-2 px-3 rounded-xl outline-none shadow-sm cursor-pointer focus:ring-1 focus:ring-green-400"
        onChange={(e) => setSortOrder(e.target.value)}
    >
        <option value="recent">RECENT USERS</option>
        <option value="old">OLD USERS</option>
    </select>

    <div className="relative w-full sm:w-80">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Search name or email..."
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border-none bg-white shadow-sm ring-1 ring-gray-200 focus:ring-2 focus:ring-green-500 outline-none text-sm"
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
    <button 
        onClick={fetchUsers}
        disabled={loading}
        className={`p-1.5 bg-green-600  border border-gray-200 rounded-xl shadow-sm hover:bg-slate-50 transition-all flex items-center justify-center group ${loading ? 'cursor-not-allowed' : 'active:scale-95'}`}
    >
        <RiRefreshLine className={`text-xl text-white group-hover:text-green-600 ${loading ? 'animate-spin text-green-600' : ''}`} />
    </button>
{!loading && (
                <p className="flex bg-green-700 items-center  gap-1 text-white px-5 py-1 rounded-full text-[20px] font-black uppercase tracking-wider animate-in fade-in zoom-in duration-500">
                   <FaUser className=''/>{filteredUsers.length}
                </p>
            )}
    </div>
                

    </div>

            <div className="bg-white rounded-[24px] shadow-xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="py-24 text-center text-green-500 font-bold uppercase tracking-widest">Syncing...</div>
                    ) : (
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-gray-100 text-slate-500 text-[14px] font-black uppercase tracking-widest">
                                    <th className="py-4 px-6 text-left">User Profile</th>
                                    <th className="py-4 px-4 text-center">My Cart</th>
                                    <th className="py-4 px-4 text-left">Full Address</th>
                                    <th className="py-4 px-4 text-left">Contact Info</th>
                                    <th className="py-4 px-4 text-center">Social</th>
                                    <th className="py-4 px-4 text-center">User Role</th>
                                    <th className="py-4 px-4 text-center">Manage Role</th>
                                    <th className="py-4 px-6 text-right text-xs">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((user) => {
                                    const details = user.details || {};
                                    const addr = details.address || {};
                                    const cart = user.cartDetails || [];
                                    const phone = details.phone || "";

                                    return (
                                        <tr key={user._id} className="group hover:bg-green-50/20 transition-all border-b border-gray-50 last:border-none">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <img 
                                                        src={details.image || 'https://i.ibb.co/K6MFyVs/others.png'} 
                                                        className="w-12 h-12 rounded-xl object-cover shadow-sm ring-2 ring-white"
                                                        alt=""
                                                    />
                                                    <div className="max-w-[250px]">
                                                        <h4 className="font-bold text-slate-800 text-base uppercase leading-tight truncate">{details.name || 'No Name'}</h4>
                                                        <p className="text-[14px] text-slate-400 truncate lowercase">{details.email || user.email }</p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="py-6 px-6 text-center">
                                                <button 
                                                   onClick={() => { setSelectedUser(user); setIsModalOpen(true); }}
                                                    className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 px-3 py-1.5 rounded-lg font-black text-[10px] hover:bg-green-600 hover:text-white transition-all shadow-sm border border-green-100"
                                                >
                                                    <RiShoppingCartLine className="text-2xl" />
                                                   {user.cartDetails?.products?.length || 0}
                                                </button>
                                            </td>

                                            <td className="py-4 px-4 text-left ">
                                                <div className="flex items-start text-2xl gap-1.5 text-[11px] text-slate-500 font-medium leading-relaxed max-w-[180px]">
                                                    <FaMapMarkerAlt className="text-red-400 text-xl mt-0.5 flex-shrink-0" />
                                                    <span className='text-sm'>{addr.street ? `${addr.street}, ${addr.city}, ${addr.zip}` : 'No Address'}</span>
                                                </div>
                                            </td>

                                            <td className="py-4 px-4 text-left">
                                                <p className="text-base text-slate-700 font-black flex items-center gap-1.5">
                                                    <FaPhoneAlt className="text-green-500 text-[14px]" /> {phone || 'N/A'}
                                                </p>
                                            </td>

                                            <td className="py-4 px-4 text-center">
                                                <div className="flex justify-center gap-2">
                                                    <a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer" className=" bg-green-500 text-white rounded-lg shadow-sm hover:scale-110 transition-transform"><FaWhatsapp className="text-2xl p-0.5" /></a>
                                                    <a href={`tel:${phone}`} className=" bg-blue-500 text-white rounded-lg shadow-sm hover:scale-110 transition-transform"><FaPhoneVolume className="text-2xl p-0.5" /></a>
                                                </div>
                                            </td>

                                            <td className="py-4 px-4 text-center">
                                                <span className={`px-2 py-0.5 rounded-md text-[12px] font-black uppercase ${user.role === 'admin' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>{user.role}</span>
                                            </td>

                                            <td className="py-4 px-4 text-center bg-yellow-200/20">
                                                <select
                                                    value={user.role}
                                                    onChange={(e) => handleRoleChange(user.email, e.target.value)}
                                                    className="border-1 border-gray-300 text-black font-bold py-1 px-1.5 rounded-md text-[11px] border-none outline-none focus:ring-1 focus:ring-green-400 cursor-pointer"
                                                >
                                                    <option value="customer">CUSTOMER</option>
                                                    <option value="admin">ADMIN</option>
                                                </select>
                                            </td>

                                            <td className="py-4 px-6 text-center">
                                                <button onClick={() => handleDeleteClick(user)} className="p-2 text-red-600 hover:text-red-600 hover:bg-red-200 rounded-lg transition-all "><RiDeleteBin5Line className="text-2xl" /></button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Modal remains same size but with refined text */}
          {/* --- Premium Cart Modal --- */}
{isModalOpen && selectedUser && (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 transition-all duration-300">
        <div className="bg-white w-full max-w-md rounded-[36px] shadow-2xl border border-white/50 overflow-hidden animate-in zoom-in-95 duration-300">
            
            <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-gradient-to-b from-white to-slate-50/50">
                <div>
                    <h3 className="text-xl font-black uppercase text-slate-800 tracking-tight">Shopping Cart</h3>
                    <div className="flex items-center gap-2 mt-1.5">
                         <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded-full uppercase">
                            {selectedUser.cartDetails?.products?.length || 0} Items
                         </span>
                        <p className="text-xs text-slate-400 font-medium lowercase truncate max-w-[200px]">
                            {selectedUser.email}
                        </p>
                    </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-100 text-slate-500 rounded-full hover:bg-red-50 hover:text-red-500 transition-all">
                    <RiCloseLine className="text-xl" />
                </button>
            </div>

            <div className="p-6 max-h-[380px] overflow-y-auto custom-scrollbar bg-white space-y-3">
                {selectedUser.cartDetails?.products?.length > 0 ? (
                    selectedUser.cartDetails.products.map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-green-200 transition-all group">
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <img 
                                        src={item.product?.images?.[0] || "https://i.ibb.co/K6MFyVs/others.png"} 
                                        className="w-16 h-16 rounded-xl object-cover border border-slate-200" 
                                        alt={item.product?.name} 
                                    />
                                    <span className="absolute -top-2 -right-2 bg-slate-800 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">
                                        x{item.quantity || 1}
                                    </span>
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-slate-800 uppercase leading-tight">
                                        {/* {item.product?.name || 'Mahogany Tree'}  */}
                                        {item.product?.name || 'Tree Name Loading...'}
                                        
                                    </p>
                                    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">
                                        Unit Price: Tk {item.product?.price || 0}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="font-black text-green-600 text-sm">
                                    Tk {(item.product?.price || 0) * (item.quantity || 1)}
                                </p>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                        <RiShoppingCartLine className="text-4xl text-slate-300 mb-2" />
                        <p className="text-slate-500 font-bold text-sm uppercase">Cart is empty</p>
                    </div>
                )}
            </div>

            <div className="p-6 bg-slate-900 text-white">
                <div className="flex justify-between items-center mb-1">
                     <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">Subtotal</span>
                     <span className="text-sm font-bold text-slate-300">Tk {selectedUser.cartDetails?.totalPrice || 0}</span>
                </div>
                <div className="flex justify-between items-end border-t border-slate-800 pt-3 mt-2">
                    <span className="text-[10px] font-bold text-green-400 uppercase tracking-[2px]">Grand Total</span>
                    <span className="text-3xl font-black text-white">
                        <span className="text-lg text-green-500 mr-1 font-bold">Tk</span>
                        {selectedUser.cartDetails?.totalPrice || 0}
                    </span>
                </div>
            </div>
        </div>
    </div>
)}


{/* --- Delete Confirmation Modal --- */}
{isDeleteModalOpen && (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
        <div className="bg-white w-full max-w-sm rounded-[32px] shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 text-center">
                <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <RiDeleteBin5Line className="text-4xl" />
                </div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Are you sure?</h3>
                <p className="text-sm text-slate-500 mt-2 font-medium">
                    You are about to delete <span className="font-bold text-slate-700">{userToDelete?.email}</span>. This action cannot be undone.
                </p>
            </div>
            
            <div className="flex gap-3 p-6 bg-slate-50">
                <button 
                    onClick={() => setIsDeleteModalOpen(false)}
                    className="flex-1 py-3 px-4 bg-white text-slate-600 font-bold rounded-2xl border border-slate-200 hover:bg-slate-100 transition-all uppercase text-xs tracking-widest"
                >
                    Cancel
                </button>
                <button 
                    onClick={confirmDelete}
                    className="flex-1 py-3 px-4 bg-red-600 text-white font-bold rounded-2xl hover:bg-red-700 shadow-lg shadow-red-200 transition-all uppercase text-xs tracking-widest"
                >
                    Yes, Delete
                </button>
            </div>
        </div>
    </div>
)}
        </div>
    );
};

export default Users;