import React, { createContext, useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../providers/AuthProvider';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const { user } = useContext(AuthContext);
    const [cartData, setCartData] = useState(null);

    const fetchCartData = async () => {
        if (!user?.email) {
            setCartData(null);
            return;
        }

        try {
            const response = await fetch(`https://nature-nest-backend.onrender.com/api/v1/cart/${user.email}`);
            const result = await response.json();
            
            if (result.success && result.data) {
                const data = result.data;


                const freshTotal = data.products.reduce((acc, item) => {
                    const price = item.productId?.price || 0;
                    const quantity = item.quantity || 0;
                    return acc + (price * quantity);
                }, 0);

                // নতুন ডাটা সেট করছি যেখানে totalPrice সবসময় সঠিক থাকবে
                setCartData({
                    ...data,
                    totalPrice: freshTotal 
                });
            } else {
                setCartData({ products: [], totalPrice: 0 });
            }
        } catch (error) {
            console.error('Cart fetch error:', error);
        }
    };

    useEffect(() => {
        if (user?.email) {
            fetchCartData();
        } else {
            setCartData(null);
        }
    }, [user?.email]);

    return (
        <CartContext.Provider value={{ cartData, fetchCartData }}>
            {children}
        </CartContext.Provider>
    );
};