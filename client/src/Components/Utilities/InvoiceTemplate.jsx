import React, { forwardRef } from 'react';

const InvoiceTemplate = forwardRef(({ order }, ref) => {
    if (!order) return null;

    const subtotal = order.totalPrice - order.deliveryCharge;
    const isPaid = order.paymentStatus?.toLowerCase() === 'paid';

    return (
        /* ফিক্স: h-auto এবং min-h-[297mm] যাতে ছোট অর্ডারে ১ পেজ থাকে আর বড় অর্ডারে অটো বাড়ে */
        <div 
            ref={ref} 
            className="p-10 bg-white text-slate-800 font-sans w-[210mm] min-h-[297mm] h-auto relative flex flex-col justify-between" 
            style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
        >
            
            {/* Background Decoration - subtle leaf/green feel */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-50 rounded-full -mr-20 -mt-20 z-0 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-60 h-60 bg-emerald-50 rounded-full -ml-30 -mb-30 z-0 pointer-events-none"></div>

            <div className="relative z-10 flex-grow">
                {/* --- Header Section --- */}
                <div className="flex justify-between items-center border-b-4 border-emerald-600 pb-8 mb-10">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-14 h-14 rounded-lg flex items-center justify-center">
                                <img 
                                    src="/logo.png" 
                                    alt="NatureNest Logo" 
                                    className="h-14 w-auto object-contain"
                                    onError={(e) => e.target.style.display='none'}
                                />
                            </div>
                            <h1 className="text-4xl font-black bg-gradient-to-r from-emerald-700 via-yellow-500 to-green-600 bg-clip-text text-transparent tracking-tighter uppercase">
                                NatureNest
                            </h1>
                        </div>
                        <p className="text-xs font-bold text-green-700 uppercase tracking-[0.2em]">Purity in every drop</p>
                        <div className="mt-4 text-[11px] text-slate-500 leading-tight">
                            <p>123 Nature Lane, Sector 7, Uttara</p>
                            <p>Dhaka - 1230, Bangladesh</p>
                            <p>Support: +880 1XXX-XXXXXX</p>
                        </div>
                    </div>
                    
                    <div className="text-right">
                        <h2 className="text-5xl font-black text-slate-200 uppercase mb-2">Invoice</h2>
                        <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-700">Invoice No: <span className="text-emerald-700 font-black">#{order.tran_id}</span></p>
                            <p className="text-sm text-slate-500 font-medium">Date: {new Date(order.createdAt).toLocaleDateString('en-GB')}</p>
                            {isPaid && (
                                <div className="inline-block mt-2 px-4 py-1 border-2 border-emerald-600 font-black rounded uppercase transform -rotate-12 relative">
                                    <span className="bg-gradient-to-r from-emerald-700 via-yellow-500 to-green-600 bg-clip-text text-transparent">
                                        Paid
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* --- Client & Order Info Section --- */}
                <div className="grid grid-cols-2 gap-12 mb-12">
                    <div className="border-l-4 border-green-600 pl-5">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Customer Details</h3>
                        <p className="text-xl font-bold text-slate-800 mb-1">{order.name}</p>
                        <p className="text-sm font-medium text-slate-600 mb-2">{order.phone}</p>
                        <p className="text-sm text-slate-500 leading-relaxed max-w-[250px] italic">
                            {order.address}
                        </p>
                    </div>
                    
                    <div className="bg-emerald-50 p-6 rounded-2xl border border-green-600">
                        <h3 className="text-xs font-black text-emerald-700 uppercase tracking-widest mb-4 border-b border-emerald-200 pb-2">Order Summary</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-emerald-800/70 font-medium">Payment Method:</span>
                                <span className="font-bold uppercase text-emerald-900">{order.paymentMethod}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-emerald-800/70 font-medium">Payment Status:</span>
                                <span className={`font-bold uppercase ${isPaid ? 'text-emerald-600' : 'text-amber-600'}`}>
                                    {order.paymentStatus}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- Items Table --- */}
                <div className="mb-10 rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-white bg-gradient-to-r from-emerald-700 via-yellow-600 to-green-600">
                                <th className="py-4 px-6 uppercase text-[10px] font-black tracking-widest">Item Description</th>
                                <th className="py-4 px-6 text-center uppercase text-[10px] font-black tracking-widest">Unit Price</th>
                                <th className="py-4 px-6 text-center uppercase text-[10px] font-black tracking-widest">Quantity</th>
                                <th className="py-4 px-6 text-right uppercase text-[10px] font-black tracking-widest">Line Total</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {order.products?.map((item, idx) => (
                                <tr key={idx} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-emerald-50/30'} break-inside-avoid`}>
                                    <td className="py-5 px-6">
                                        <p className="font-bold text-slate-800">{item.productName}</p>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-tighter">SKU: {item.productId?._id?.slice(-6) || 'N/A'}</p>
                                    </td>
                                    <td className="py-5 px-6 text-center font-medium">৳{item.price}</td>
                                    <td className="py-5 px-6 text-center font-bold text-emerald-700">{item.quantity}</td>
                                    <td className="py-5 px-6 text-right font-black text-slate-900">৳{item.price * item.quantity}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* --- Calculation Section --- */}
                <div className="flex justify-end pr-6 break-inside-avoid">
                    <div className="w-80 space-y-3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                        <div className="flex justify-between text-sm text-slate-500 font-medium">
                            <span>Subtotal Amount:</span>
                            <span>৳ {subtotal}</span>
                        </div>
                        <div className="flex justify-between text-sm text-slate-500 font-medium">
                            <span>Shipping Charge:</span>
                            <span>৳ {order.deliveryCharge}</span>
                        </div>
                        <div className="pt-3 border-t-2 border-slate-200 flex justify-between items-center">
                            <span className="text-lg font-black text-slate-800 uppercase tracking-tighter">Grand Total</span>
                            <span className="text-2xl font-black bg-gradient-to-r from-emerald-700 via-yellow-500 to-green-600 bg-clip-text text-transparent tracking-tighter">
                                ৳ {order.totalPrice}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- Footer & Notice --- */}
            {/* break-inside-avoid নিশ্চিত করবে যে ফুটার কখনো অর্ধেক হয়ে ২ পেজে ভাগ হবে না */}
            <div className="mt-8 relative z-10 break-inside-avoid">
                <div className="grid grid-cols-2 gap-10 items-end mb-6">
                    <div className="text-[10px] text-slate-400 space-y-1 font-medium italic">
                        <p className="font-bold uppercase text-slate-500 not-italic border-b border-slate-100 w-max mb-1">Terms & Conditions:</p>
                        <p>• Goods once sold are not returnable without valid cause.</p>
                        <p>• Keep this invoice for future claims or support.</p>
                        <p>• NatureNest BD reserves all rights to product quality.</p>
                    </div>
                    <div className="text-right">
                        <div className="inline-block w-48 border-b-2 border-slate-200 mb-2"></div>
                        <p className="text-[10px] font-black uppercase text-emerald-800 tracking-widest">Authorized Signature</p>
                    </div>
                </div>
                
                <div className="pt-6 border-t border-emerald-100 text-center">
                    <p className="text-sm font-black italic bg-gradient-to-r from-emerald-700 via-yellow-500 to-green-600 bg-clip-text text-transparent tracking-widest uppercase">
                        Thank you for choosing NatureNest!
                    </p>
                    <p className="text-[9px] text-slate-400 mt-1 italic font-medium uppercase tracking-widest font-bold">www.naturenest.com • © 2026 NatureNest BD</p>
                </div>
            </div>
        </div>
    );
});

export default InvoiceTemplate;