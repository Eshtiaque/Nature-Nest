import React from 'react';
import { Link } from 'react-router-dom';
import { FaTimesCircle } from 'react-icons/fa';

const PaymentFail = () => {
    return (
        <div className="flex items-center justify-center p-4 lg:mt-20 z-10 relative">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center border border-red-100">
                <div className="flex justify-center mb-6">
                    <FaTimesCircle className="w-20 h-20 text-red-500" />
                </div>
                
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Payment Failed!</h2>
                <p className="text-gray-600 mb-6">
                    We couldn't process your payment. This could be due to a technical error or insufficient funds. Please try again.
                </p>

                <div className="bg-red-50 rounded-xl p-4 mb-8">
                    <p className="text-sm text-red-700 font-medium uppercase tracking-wider">Status</p>
                    <p className="text-lg font-bold text-red-900">Transaction Unsuccessful</p>
                </div>

                <div className="space-y-3">
                    <Link 
                        to="/cart" 
                        className="block w-full bg-red-600 text-white font-bold py-3 rounded-xl hover:bg-red-700 transition-all shadow-md text-center"
                    >
                        Try Again
                    </Link>
                    <Link 
                        to="/" 
                        className="block w-full text-gray-600 font-semibold py-2 hover:underline text-center"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PaymentFail;