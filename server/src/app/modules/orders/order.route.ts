import express from 'express';
import { OrderControllers } from './order.controller';

const router = express.Router();

// ১. POST রাউটগুলো (সবার আগে)
router.post('/steadfast-webhook', OrderControllers.steadfastWebhook);
router.post('/create-order', OrderControllers.createOrder); 

// ২. সাধারণ GET রাউট
router.get('/', OrderControllers.getAllOrders);
router.get('/my-orders/:email', OrderControllers.getOrdersByEmail); 

// ৩. ডাইনামিক আইডি (ID) ওয়ালা রাউটগুলো সবার শেষে
// খেয়াল করুন: এখানে /:orderId সবার শেষে রাখা হয়েছে
router.patch('/remove-item/:orderId', OrderControllers.removeItem);
router.patch('/push-to-steadfast/:orderId', OrderControllers.pushToCourier);
router.patch('/update-status/:id', OrderControllers.updateOrderStatus);

router.get('/:orderId', OrderControllers.getSingleOrder); 


export const OrderRoute = router;