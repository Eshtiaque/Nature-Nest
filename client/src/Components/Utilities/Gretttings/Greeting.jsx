import React, { useEffect, useState } from 'react';
import useAuth from '../../../hooks/useAuth';

const Greeting = () => {
    const { user } = useAuth();
    const [dbUser, setDbUser] = useState(null);
    const hours = new Date().getHours();
    const greeting = hours < 12 ? 'Good Morning' : hours < 18 ? 'Good Afternoon' : 'Good Evening';

    useEffect(() => {
        if (user?.email) {
            fetch(`https://nature-nest-backend.onrender.com/api/v1/users/${user.email}`)
                .then(res => res.json())
                .then(data => {
                    setDbUser(data.data);
                });
        }
    }, [user?.email]);

    // যদি ইউজার লগইন করা থাকে, তবে নাম দেখাবে। 
    // ১. ডাটাবেজের নাম (dbUser.name)
    // ২. ফায়ারবেসের নাম (user.displayName)
    // ৩. কোনোটাই না থাকলে 'Guest'
    const nameToShow = dbUser?.name || user?.displayName || (user ? 'User' : 'Guest');

    return (
        <div className="flex items-center gap-3">
            {user ? (
                <div>
                    <p className='text-sm text-slate-500'>{greeting},</p>
                    <p className="text-xl  font-semibold">
                        {nameToShow}
                    </p>
                </div>
            ) : (
                <div>
                    <p className='text-sm text-slate-500'>{greeting},</p>
                    <p className="text-lg  font-semibold">
                        {'Guest'}
                    </p>

                </div>
            )}
        </div>
    );
};

export default Greeting;
