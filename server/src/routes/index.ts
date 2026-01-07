import { Router } from "express";
import multer from 'multer';
import { UserRoutes } from "../app/modules/User/user.route";
import { CustomerRoutes } from "../app/modules/Ucustomer/ucustomer.route";
import { AdminRoutes } from "../app/modules/Admin/Admin.router";
import { ProductRoute } from "../app/modules/Product/Product.route";
import { OrderRoute } from "../app/modules/orders/order.route";
import { CartRoutes } from "../app/modules/Cart/cart.route";
import { ReviewRoutes } from "../app/modules/Review/Review.route";


import { classifyDiseaseController } from '../app/controller/MLController'; 
import { PaymentRoutes } from "../app/modules/Payment/payment.route";
import { DeliverySettingRoutes } from "../app/modules/Settings/deliverySetting.route";


const router = Router();

const upload = multer({ dest: 'uploads/' });

// =======================================================
// *** 1. new ML classification root ***
router.post(
    '/classify-disease', 
    upload.single('leafImage'), 
    classifyDiseaseController
);
// =======================================================


const moduleRoutes = [
    {
        path: '/users',
        route: UserRoutes
    },
    {
        path: '/customer',
        route: CustomerRoutes
    },
    {
        path: '/admin',
        route: AdminRoutes
    },
    {
        path: '/products',
        route: ProductRoute
    },
    {
        path: '/orders',
        route: OrderRoute
    },
    {
        path: '/cart',
        route: CartRoutes
    },
    {
        path: '/reviews',
        route: ReviewRoutes
    },
    // *** ২. পেমেন্ট মডিউলটি এখানে যুক্ত করা হলো ***
    {
        path: '/payment',
        route: PaymentRoutes
    },
    {
    path: '/delivery-settings', 
    route: DeliverySettingRoutes,
  },

]

moduleRoutes.forEach(route => router.use(route.path, route.route))

export default router  