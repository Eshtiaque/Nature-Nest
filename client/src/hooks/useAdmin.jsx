import { useEffect, useState } from "react";
import useAuth from "./useAuth";

const useAdmin = () => {
    const { user, loading: authLoading } = useAuth();
    const [isAdmin, setIsAdmin] = useState(false);
    const [isAdminLoading, setIsAdminLoading] = useState(true);

    const userEmail = user?.email;

    useEffect(() => {


        if (!authLoading && userEmail) {
            console.log("Fetching from DB for:", userEmail);
            fetch(`https://nature-nest-backend.onrender.com/api/v1/users/${userEmail}`)
                .then((res) => res.json())
                .then((data) => {
                    const role = data?.data?.user?.role || data?.data?.role;
                    console.log("Role found:", role);

                    if (role === 'admin') {
                        setIsAdmin(true);
                    } else {
                        setIsAdmin(false);
                    }
                    setIsAdminLoading(false);
                })
                .catch(() => {
                    setIsAdminLoading(false);
                });
        } else if (!authLoading && !userEmail) {
            setIsAdminLoading(false);
        }
    }, [userEmail, authLoading]);

    return [isAdmin, isAdminLoading];
};

export default useAdmin;