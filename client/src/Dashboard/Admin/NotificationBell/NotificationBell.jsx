import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBell, FaCheckDouble, FaLeaf, FaBox, FaExclamationTriangle, FaCircle } from 'react-icons/fa';
import { toast } from 'sonner';

const NotificationPanel = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // ১. ব্যাকএন্ড থেকে নোটিফিকেশন আনা
  const fetchNotifications = async () => {
    try {
      const res = await fetch('https://nature-nest-backend.onrender.com/api/v1/notifications');
      const data = await res.json();
      if (data.success) setNotifications(data.data);
    } catch (err) {
      console.error("Error fetching notifications", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // ৩০ সেকেন্ড পর পর আপডেট

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      clearInterval(interval);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // ২. নোটিফিকেশন ক্লিক করলে যা হবে (রিড মার্ক + নেভিগেশন)
  const handleNotificationClick = async (id) => {
    try {
      // ব্যাকএন্ডে রিড মার্ক করার রিকোয়েস্ট
      await fetch(`https://nature-nest-backend.onrender.com/api/v1/notifications/${id}`, { method: 'PATCH' });

      // লোকাল স্টেট আপডেট
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));

      // প্যানেল বন্ধ করা
      setIsOpen(false);

      // সরাসরি অর্ডার পেজে নিয়ে যাওয়া
      navigate('/dashboard/orders');

    } catch (err) {
      console.error("Click handle error", err);
    }
  };

  // ৩. সব একসাথে রিড মার্ক করা
  const handleMarkAllRead = async () => {
    try {
      await fetch('https://nature-nest-backend.onrender.com/api/v1/notifications/read-all', { method: 'PATCH' });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success("All notifications marked as read", {
        style: { background: '#f0fdf4', color: '#166534', border: '1px solid #22c55e' }
      });
    } catch (err) {
      toast.error("Error marking all as read");
    }
  };

  return (
    <div className="relative" ref={dropdownRef} style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* --- বেল বাটন উইথ পালস এনিমেশন --- */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2.5 rounded-full transition-all duration-500 shadow-sm ${isOpen ? 'bg-green-700 text-white ring-4 ring-green-100' : 'bg-green-50 text-green-700 hover:bg-green-100'
          }`}
      >
        <FaBell size={20} className={unreadCount > 0 ? 'animate-swing' : ''} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-5 w-5 bg-red-600 text-white text-[10px] font-bold items-center justify-center border-2 border-white">
              {unreadCount}
            </span>
          </span>
        )}
      </button>

      {/* --- ড্রপডাউন প্যানেল: ডিপ গ্রিন ভাইব --- */}
      {isOpen && (
        <div className="absolute right-0 mt-4 w-80 md:w-[400px] bg-white border border-green-100 rounded-[24px] shadow-[0_25px_50px_-12px_rgba(20,83,45,0.15)] z-[100] overflow-hidden animate-in fade-in zoom-in-95 duration-200">

          {/* হেডার: ডিপ ফরেস্ট গ্রিন */}
          <div className="p-6 bg-gradient-to-br from-green-800 via-green-700 to-green-600 text-white">
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <FaLeaf className="text-green-300" size={16} />
                Alerts Center
              </h3>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all"
                >
                  Mark all read
                </button>
              )}
            </div>
            <p className="text-green-100 text-xs opacity-80">You have {unreadCount} new notifications</p>
          </div>

          {/* বডি: নোটিফিকেশন লিস্ট */}
          <div className="max-h-[400px] overflow-y-auto bg-white custom-scrollbar">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <div
                  key={n._id}
                  onClick={() => handleNotificationClick(n._id)}
                  className={`group relative p-4 border-b border-green-50 cursor-pointer transition-all duration-200 flex gap-4 ${!n.isRead ? 'bg-green-50/40 hover:bg-green-50/60' : 'hover:bg-gray-50 opacity-90'
                    }`}
                >
                  {/* আইকন বক্স */}
                  <div className={`mt-1 p-3 rounded-xl h-fit shadow-sm ${n.type === 'low_stock' ? 'bg-orange-50 text-orange-600' : 'bg-green-100 text-green-700'
                    }`}>
                    {n.type === 'low_stock' ? <FaExclamationTriangle size={15} /> : <FaBox size={15} />}
                  </div>

                  {/* টেক্সট সেকশন */}
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <p className={`text-[13px] leading-snug pr-3 ${!n.isRead ? 'font-bold text-green-950' : 'text-gray-600'}`}>
                        {n.message}
                      </p>
                      {!n.isRead && (
                        <div className="h-2 w-2 bg-green-600 rounded-full mt-1.5 shadow-[0_0_8px_rgba(22,101,52,0.5)]"></div>
                      )}
                    </div>

                    <div className="flex items-center gap-3 mt-2">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md uppercase ${n.type === 'low_stock' ? 'bg-orange-100 text-orange-700' : 'bg-green-200 text-green-800'
                        }`}>
                        {n.type?.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-20">
                <FaLeaf size={32} className="text-green-100 mb-3" />
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">No notifications yet</p>
              </div>
            )}
          </div>

          {/* ফুটার */}
          <div className="p-3 bg-white border-t border-green-50 text-center">
            <button
              onClick={() => setIsOpen(false)}
              className="text-[10px] text-green-800 hover:text-green-950 font-black uppercase tracking-widest py-2 px-4 rounded-lg hover:bg-green-50 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;