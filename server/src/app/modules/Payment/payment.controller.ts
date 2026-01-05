import { Request, Response } from "express";
// @ts-expect-error: sslcommerz-lts does not have built-in type definitions
import SSLCommerzPayment from 'sslcommerz-lts';
import { OrderServices } from "../orders/order.service";

const initPayment = async (req: Request, res: Response) => {
    const transactionId = `TXN-${Date.now()}`;
    const orderData = req.body;

    const data = {
        total_amount: Number(orderData.totalPrice),
        currency: 'BDT',
        tran_id: transactionId,


        success_url: `https://nature-nest-backend.onrender.com/api/v1/payment/success/${transactionId}`,
        fail_url: `https://nature-nest-backend.onrender.com/api/v1/payment/fail/${transactionId}`,
        cancel_url: `https://nature-nest-backend.onrender.com/api/v1/payment/cancel/${transactionId}`,

        ipn_url: `https://nature-nest-backend.onrender.com/api/v1/payment/ipn`,
        shipping_method: 'Courier',
        product_name: 'Nature Nest Plant',
        product_category: 'Nursery',
        product_profile: 'general',


        cus_name: orderData.name || 'Customer',
        cus_email: orderData.email || 'customer@mail.com',
        cus_add1: 'Dhaka',
        cus_add2: 'Dhaka',
        cus_city: 'Dhaka',
        cus_state: 'Dhaka',
        cus_postcode: '1000',
        cus_country: 'Bangladesh', // ম্যান্ডেটরি
        cus_phone: orderData.phone || '01700000000', // ম্যান্ডেটরি
        cus_fax: '01700000000',

        // শিপিং ইনফরমেশন
        ship_name: 'Customer Name',
        ship_add1: 'Dhaka',
        ship_add2: 'Dhaka',
        ship_city: 'Dhaka',
        ship_state: 'Dhaka',
        ship_postcode: 1000,
        ship_country: 'Bangladesh',
    };

    const isLive = process.env.SSL_IS_LIVE === 'true'; 

    const sslcz = new SSLCommerzPayment(
        process.env.SSL_STORE_ID,
        process.env.SSL_STORE_PASS,
        isLive // এখানে false এর বদলে variable টি দিন
    );

    try {
        const apiResponse = await sslcz.init(data);

        if (apiResponse?.GatewayPageURL) {
            res.send({ url: apiResponse.GatewayPageURL });
        } else {
            console.log("SSL Error Response:", apiResponse); 
            res.status(400).send({
                message: "SSL Session Failed",
                reason: apiResponse?.failedreason || "Unknown error"
            });
        }
    } catch (error) {
        console.error("Internal Error:", error);
        res.status(500).send({ message: "Internal Server Error" });
    }
};

const paymentSuccess = async (req: Request, res: Response) => {
    const { tranId } = req.params;

    try {

        const result = await OrderServices.updatePaymentStatusIntoDB(tranId);

        if (result) {
            console.log("Payment Successful & DB Updated:", tranId);
            res.redirect(`https://nature0nest.netlify.app/payment/success/${tranId}`);
        } else {
            console.error("Order not found for transaction:", tranId);
            res.redirect(`https://nature0nest.netlify.app/payment/fail`);
        }
    } catch (error) {
        console.error("Success Redirect Error:", error);
        res.redirect(`https://nature0nest.netlify.app/payment/fail`);
    }
};

const paymentFail = async (req: Request, res: Response) => {
    res.redirect(`https://nature0nest.netlify.app/payment/fail`);
};

const paymentCancel = async (req: Request, res: Response) => {
    res.redirect(`https://nature0nest.netlify.app/cart`);
};

export const PaymentController = {
    initPayment,
    paymentSuccess,
    paymentFail,
    paymentCancel
};