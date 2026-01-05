import express from 'express';
import { OrderControllers } from './order.controller';

const router = express.Router();

// ১. নতুন অর্ডার তৈরি এবং পেমেন্ট ইনিশিয়ালাইজ করা
router.post('/create-order', OrderControllers.createOrder); 

// ২. সব অর্ডার দেখার জন্য (অ্যাডমিন প্যানেলের জন্য)
router.get('/', OrderControllers.getAllOrders);

// ৩. একটি নির্দিষ্ট ইমেইল দিয়ে সব অর্ডার খোঁজা (ইউজার প্রোফাইলের জন্য - নতুন)
router.get('/my-orders/:email', OrderControllers.getOrdersByEmail); 

// ৪. নির্দিষ্ট আইডি দিয়ে একটি অর্ডার দেখা
router.get('/:orderId', OrderControllers.getSingleOrder);

export const OrderRoute = router;