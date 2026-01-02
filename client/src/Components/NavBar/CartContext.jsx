import React, { createContext, useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../providers/AuthProvider';


export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const { user } = useContext(AuthContext);
    const [cartData, setCartData] = useState(null);

    // কার্ট ডাটা ফেচ করার ফাংশন
    const fetchCartData = async () => {
        if (!user?.email) return;
        try {
            const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/cart/${user.email}`);
            const result = await response.json();
            if (result.success) {
                setCartData(result.data);
            }
        } catch (error) {
            console.error('Cart fetch error:', error);
        }
    };

    // যখন ইউজার প্রথমবার আসে তখন ডাটা লোড হবে
    useEffect(() => {
        fetchCartData();
    }, [user?.email]);

    return (
        <CartContext.Provider value={{ cartData, fetchCartData }}>
            {children}
        </CartContext.Provider>
    );
};