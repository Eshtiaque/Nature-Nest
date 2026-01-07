import React, { useState, useEffect } from 'react';
import { FaCog, FaLock, FaBell, FaUserShield, FaSave, FaPalette, FaCreditCard, FaTools, FaRegFileAlt, FaUsers, FaTruck } from "react-icons/fa";
import { toast } from 'sonner';

const Settings = () => {
    // ... আপনার আগের স্টেটগুলো
    const [notificationEnabled, setNotificationEnabled] = useState(true);
    const [darkMode, setDarkMode] = useState(false);
    const [siteTitle, setSiteTitle] = useState("My SaaS Platform");
    const [currency, setCurrency] = useState("USD");

    // ১. ডেলিভারি সেটিংসের জন্য স্টেট
    const [deliverySettings, setDeliverySettings] = useState({
        insideDistrictName: 'Dhaka',
        insideDistrictPrice: 100,
        outsideDistrictPrice: 150
    });

    // ২. ডাটাবেজ থেকে বর্তমান সেটিংস নিয়ে আসা (useEffect)
    useEffect(() => {
        fetch('https://nature-nest-backend.onrender.com/api/v1/delivery-settings')
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setDeliverySettings(data.data);
                }
            });
    }, []);

    const handleSaveSettings = async () => {
        try {
            // এখানে ডেলিভারি সেটিংস সেভ করার API কল
            const response = await fetch('https://nature-nest-backend.onrender.com/api/v1/delivery-settings/update', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(deliverySettings)
            });
            const data = await response.json();

            if (data.success) {
                toast.success('Settings and Delivery Rates saved successfully!');
            }
        } catch (error) {
            toast.error('Failed to save settings');
        }
    };

    return (
        <div className="p-6 space-y-8  min-h-screen">
            <h2 className="text-3xl font-black uppercase  inline-block pb-1">Dashboard Settings</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

                {/* --- DELIVERY SETTINGS (New Section) --- */}
                <div className="bg-white p-6 shadow-lg rounded-2xl border-2 border-green-100 hover:shadow-xl transition duration-300">
                    <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                        <div className="p-2 bg-green-100 rounded-lg mr-3">
                            <FaTruck className="text-green-600" />
                        </div>
                        Delivery Charges
                    </h3>
                    <div className="space-y-5">
                        {/* টার্গেট জেলা */}
                        <div>
                            <label className="text-xs font-bold uppercase text-gray-500 block mb-1">Target District</label>
                            <input
                                type="text"
                                value={deliverySettings.insideDistrictName}
                                onChange={(e) => setDeliverySettings({ ...deliverySettings, insideDistrictName: e.target.value })}
                                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                                placeholder="e.g. Dhaka"
                            />
                        </div>

                        {/* টার্গেট জেলার প্রাইস */}
                        <div>
                            <label className="text-xs font-bold uppercase text-gray-500 block mb-1">Price for {deliverySettings.insideDistrictName}</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-gray-400">Tk</span>
                                <input
                                    type="number"
                                    value={deliverySettings.insideDistrictPrice}
                                    onChange={(e) => setDeliverySettings({ ...deliverySettings, insideDistrictPrice: Number(e.target.value) })}
                                    className="w-full p-2.5 pl-10 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none font-bold"
                                />
                            </div>
                        </div>

                        {/* অন্যান্য জেলার প্রাইস */}
                        <div>
                            <label className="text-xs font-bold uppercase text-gray-500 block mb-1">Price for Other Districts</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-gray-400">Tk</span>
                                <input
                                    type="number"
                                    value={deliverySettings.outsideDistrictPrice}
                                    onChange={(e) => setDeliverySettings({ ...deliverySettings, outsideDistrictPrice: Number(e.target.value) })}
                                    className="w-full p-2.5 pl-10 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none font-bold"
                                />
                            </div>
                        </div>
                    </div>
                    <p className="mt-4 text-[10px] text-gray-400 italic">* Updates only affect future orders.</p>
                </div>

                {/* General Settings */}
                <div className="bg-white p-6 shadow-lg rounded-2xl border-2 border-green-100 hover:shadow-xl transition duration-300">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                        <FaCog className="mr-3 text-blue-500" /> General Settings
                    </h3>
                    <div className="space-y-4">
                        <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-600 mb-1">Site Title</span>
                            <input
                                type="text"
                                value={siteTitle}
                                onChange={(e) => setSiteTitle(e.target.value)}
                                className="p-2 border rounded-xl"
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-700 text-sm">Notifications</span>
                            <button
                                onClick={() => setNotificationEnabled(!notificationEnabled)}
                                className={`px-4 py-1 rounded-full text-xs font-bold transition-all ${notificationEnabled ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}
                            >
                                {notificationEnabled ? 'ON' : 'OFF'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Payment Settings */}
                <div className="bg-white p-6 shadow-lg rounded-2xl border-2 border-green-100 hover:shadow-xl transition duration-300">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                        <FaCreditCard className="mr-3 text-green-500" /> Currency & Gateway
                    </h3>
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-gray-400">Default Currency</label>
                            <select
                                value={currency}
                                onChange={(e) => setCurrency(e.target.value)}
                                className="w-full p-2 border rounded-xl mt-1 outline-none focus:border-blue-400"
                            >
                                <option value="USD">USD ($)</option>
                                <option value="BDT">BDT (৳)</option>
                                <option value="EUR">EUR (€)</option>
                            </select>
                        </div>
                    </div>
                </div>

            </div>

            {/* Save Settings Button */}
            <div className="flex justify-end pt-4">
                <button
                    onClick={handleSaveSettings}
                    className="px-8 py-4 bg-green-500 text-white rounded-2xl hover:bg-gray-800 transition shadow-2xl flex items-center font-bold tracking-wider active:scale-95"
                >
                    <FaSave className="mr-2" /> SAVE ALL CHANGES
                </button>
            </div>
        </div>
    );
};

export default Settings;