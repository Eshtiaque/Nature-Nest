import { Router } from "express";
import { PaymentController } from "./payment.controller";

const router = Router();

// পেমেন্ট শুরু করার জন্য
router.post('/init', PaymentController.initPayment);

// SSLCommerz এর কলব্যাক হ্যান্ডেল করার জন্য (এগুলো অবশ্যই POST হবে)
router.post('/success/:tranId', PaymentController.paymentSuccess);
router.post('/fail/:tranId', PaymentController.paymentFail);
router.post('/cancel/:tranId', PaymentController.paymentCancel);

export const PaymentRoutes = router;