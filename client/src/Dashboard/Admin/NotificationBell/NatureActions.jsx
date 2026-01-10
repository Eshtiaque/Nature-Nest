import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBell, FaLeaf, FaBox, FaExclamationTriangle, FaPaperPlane, FaTimes } from 'react-icons/fa';
import { CgMail } from "react-icons/cg";
import { toast } from 'sonner';

// --- ১. নোটিফিকেশন ড্রপডাউন কম্পোনেন্ট ---
// export const NotificationBadge = () => {
//     const [notifications, setNotifications] = useState([]);
//     const [isOpen, setIsOpen] = useState(false);
//     const dropdownRef = useRef(null);
//     const navigate = useNavigate();

//     const fetchNotifications = async () => {
//         try {
//             const res = await fetch('https://nature-nest-backend.onrender.com/api/v1/notifications');
//             const data = await res.json();
//             if (data.success) setNotifications(data.data);
//         } catch (err) { console.error(err); }
//     };

//     useEffect(() => {
//         fetchNotifications();
//         const interval = setInterval(fetchNotifications, 30000);
//         const handleClickOutside = (e) => {
//             if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false);
//         };
//         document.addEventListener("mousedown", handleClickOutside);
//         return () => { clearInterval(interval); document.removeEventListener("mousedown", handleClickOutside); };
//     }, []);

//     const unreadCount = notifications.filter(n => !n.isRead).length;

//     const handleAction = async (id) => {
//         await fetch(`https://nature-nest-backend.onrender.com/api/v1/notifications/${id}`, { method: 'PATCH' });
//         setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
//         setIsOpen(false);
//         navigate('/dashboard/admin/orders');
//     };

//     return (
//         <div className="relative" ref={dropdownRef}>
//             <button onClick={() => setIsOpen(!isOpen)} className={`relative p-2.5 rounded-full transition-all ${isOpen ? 'bg-green-700 text-white' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}>
//                 <FaBell size={20} className={unreadCount > 0 ? 'animate-swing' : ''} />
//                 {unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 h-5 w-5 bg-red-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">{unreadCount}</span>}
//             </button>

//             {isOpen && (
//                 <div className="absolute right-0 mt-4 w-80 md:w-96 bg-white border border-green-100 rounded-[24px] shadow-2xl z-[100] overflow-hidden animate-in zoom-in-95 duration-200">
//                     <div className="p-5 bg-green-800 text-white flex justify-between items-center">
//                         <h3 className="font-bold flex items-center gap-2 text-sm"><FaLeaf /> Alerts</h3>
//                         <p className="text-[10px] bg-white/20 px-2 py-1 rounded-full">{unreadCount} New</p>
//                     </div>
//                     <div className="max-h-80 overflow-y-auto custom-scrollbar">
//                         {notifications.length > 0 ? notifications.map(n => (
//                             <div key={n._id} onClick={() => handleAction(n._id)} className={`p-4 border-b border-green-50 cursor-pointer flex gap-3 transition-all ${!n.isRead ? 'bg-green-50/40 hover:bg-green-50' : 'hover:bg-gray-50 opacity-70'}`}>
//                                 <div className={`p-2 rounded-lg h-fit ${n.type === 'low_stock' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-700'}`}>
//                                     {n.type === 'low_stock' ? <FaExclamationTriangle size={14} /> : <FaBox size={14} />}
//                                 </div>
//                                 <div className="flex-1">
//                                     <p className={`text-[12px] leading-snug ${!n.isRead ? 'font-bold text-gray-800' : 'text-gray-500'}`}>{n.message}</p>
//                                     <span className="text-[9px] text-gray-400 mt-1 block">{new Date(n.createdAt).toLocaleTimeString()}</span>
//                                 </div>
//                             </div>
//                         )) : <p className="p-10 text-center text-gray-400 text-xs">No notifications</p>}
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// --- ২. ইমেইল কম্পোজ কম্পোনেন্ট (Internal Modal) ---
export const MailComposeAction = ({ userEmail }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ to: '', message: '' });

    const sendEmail = (e) => {
        e.preventDefault();
        toast.success(`Sending from: ${userEmail}`);
        setIsModalOpen(false);
    };

    return (
        <div className="relative">
            <button onClick={() => setIsModalOpen(true)} className="p-2.5 bg-green-50 hover:bg-green-700 text-green-800 hover:text-white rounded-full transition-all border border-green-100">
                <CgMail size={24} />
            </button>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-md rounded-[28px] shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="bg-green-900 p-6 text-white flex justify-between items-center">
                            <h3 className="font-bold tracking-wide">Compose Message</h3>
                            <button onClick={() => setIsModalOpen(false)}><FaTimes /></button>
                        </div>
                        <form onSubmit={sendEmail} className="p-6 space-y-4">
                            <div>
                                <label className="text-[10px] font-black text-green-800 uppercase tracking-widest">From</label>
                                <div className="mt-1 p-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-500 text-sm font-medium">{userEmail}</div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-green-800 uppercase tracking-widest">To</label>
                                <input type="email" required placeholder="Recipient Email" className="w-full mt-1 p-3 border border-green-100 rounded-xl focus:ring-2 focus:ring-green-600 outline-none transition-all" onChange={e => setFormData({ ...formData, to: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-green-800 uppercase tracking-widest">Message</label>
                                <textarea rows="4" required placeholder="Write your message..." className="w-full mt-1 p-3 border border-green-100 rounded-xl focus:ring-2 focus:ring-green-600 outline-none resize-none" onChange={e => setFormData({ ...formData, message: e.target.value })}></textarea>
                            </div>
                            <button type="submit" className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-green-100 transition-all active:scale-95">
                                <FaPaperPlane size={14} /> Send Now
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};