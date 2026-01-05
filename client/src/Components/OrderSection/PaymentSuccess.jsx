import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';

const PaymentSuccess = () => {
    const { tranId } = useParams();

    return (
        <div className=" flex items-center justify-center  p-4 lg:mt-20 z-10 relative">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center border border-green-100">
                <div className="flex justify-center mb-6">
                    <FaCheckCircle className="w-20 h-20 text-green-500" />
                </div>
                
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Order Confirmed!</h2>
                <p className="text-gray-600 mb-6">
                    Thank you for your purchase. Your payment was successful and your plants are being prepared for shipping.
                </p>

                <div className="bg-green-50 rounded-xl p-4 mb-8">
                    <p className="text-sm text-green-700 font-medium uppercase tracking-wider">Transaction ID</p>
                    <p className="text-lg font-mono font-bold text-green-900">{tranId}</p>
                </div>

                <div className="space-y-3">
                    <Link 
                        to="/profile" 
                        className="block w-full bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 transition-all shadow-md"
                    >
                        Track My Order
                    </Link>
                    <Link 
                        to="/" 
                        className="block w-full text-green-600 font-semibold py-2 hover:underline"
                    >
                        Continue Shopping
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccess;