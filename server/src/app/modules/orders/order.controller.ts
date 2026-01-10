/* eslint-disable @typescript-eslint/no-explicit-any */
import { OrderServices } from './order.service';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { StatusCodes } from 'http-status-codes';
// @ts-expect-error: sslcommerz-lts types not available
import SSLCommerzPayment from 'sslcommerz-lts';

// ১. নতুন অর্ডার তৈরি এবং পেমেন্ট গেটওয়েতে পাঠানো
// const createOrder = catchAsync(async (req, res) => {
//     const orderData = req.body;
//     const transactionId = `TXN-${Date.now()}`;

//     const finalOrderData = {
//         ...orderData,
//         tran_id: transactionId,
//         paymentStatus: 'pending',
//         orderStatus: 'pending'
//     };

//     // সার্ভিস এখন প্রোডাক্টের অ্যারে চেক করবে এবং স্টক কমাবে
//     const result = await OrderServices.createOrderIntoDB(finalOrderData);

//     // SSLCommerz-এ দেখানোর জন্য সব প্রোডাক্টের নাম একসাথে করছি
//     const allProductNames = result.products
//         .map((p: any) => p.productName)
//         .join(', ');

//     // SSLCommerz কনফিগারেশন
//     const data = {
//         total_amount: result.totalPrice, // টোটাল প্রাইস সরাসরি ডাটাবেজ রেজাল্ট থেকে নিচ্ছি
//         currency: 'BDT',
//         tran_id: transactionId,
//         success_url: `https://nature-nest-backend.onrender.com/api/v1/payment/success/${transactionId}`,
//         fail_url: `https://nature-nest-backend.onrender.com/api/v1/payment/fail/${transactionId}`,
//         cancel_url: `https://nature-nest-backend.onrender.com/api/v1/payment/cancel/${transactionId}`,
//         shipping_method: 'Courier',
//         product_name: allProductNames || 'Nature Nest Products',
//         product_category: 'Nursery',
//         product_profile: 'general',
//         cus_name: result.name,
//         cus_email: result.email,
//         cus_add1: result.address,
//         cus_city: 'Dhaka',
//         cus_country: 'Bangladesh',
//         cus_phone: result.phone,

//         ship_name: result.name,      
//         ship_add1: result.address,   
//         ship_city: 'Dhaka',
//         ship_state: 'Dhaka',
//         ship_postcode: 1000,
//         ship_country: 'Bangladesh',
//     };

// const isLive = process.env.SSL_IS_LIVE === 'true'; 

//     const sslcz = new SSLCommerzPayment(
//         process.env.SSL_STORE_ID,
//         process.env.SSL_STORE_PASS,
//         isLive 
//     );

//     const apiResponse = await sslcz.init(data);

//     if (apiResponse?.GatewayPageURL) {
//         // যদি লিঙ্ক পাওয়া যায় তবেই রেসপন্স পাঠান
//         sendResponse(res, {
//             statusCode: StatusCodes.OK,
//             success: true,
//             message: 'Order created and payment initialized!',
//             data: {
//                 order: result,
//                 url: apiResponse.GatewayPageURL
//             },
//         });
//     } else {
//         // কেন লিঙ্ক আসেনি সেটি টার্মিনালে প্রিন্ট করুন
//         console.error("SSLCommerz Initialization Failed:", apiResponse);

//         // ইউজারকে এরর মেসেজ দিন
//         res.status(StatusCodes.BAD_REQUEST).json({
//             success: false,
//             message: apiResponse?.failedreason || "Payment initiation failed. Check server logs.",
//             data: apiResponse
//         });
//     }
// });
const createOrder = catchAsync(async (req, res) => {
    console.log("-----------------------------------------");
    console.log("✅ ১. কন্ট্রোলারে রিকোয়েস্ট এসেছে!", req.body);
    const orderData = req.body;
    
    // ১. পেমেন্ট মেথড অনুযায়ী ট্রানজেকশন আইডি তৈরি করা
    const transactionId = orderData.paymentMethod === 'online' 
        ? `TXN-${Date.now()}` 
        : `COD-${Date.now()}`;

    const finalOrderData = {
        ...orderData,
        tran_id: transactionId,
        paymentStatus: 'pending', // দুই ক্ষেত্রেই শুরুতে পেন্ডিং থাকবে
        orderStatus: 'pending'
    };

    // ২. ডাটাবেজে অর্ডার সেভ করা এবং স্টক কমানো (সবার জন্য এক লজিক)
    const result = await OrderServices.createOrderIntoDB(finalOrderData);

    // --- ৩. যদি পেমেন্ট মেথড 'Cash on Delivery' (COD) হয় ---
    if (orderData.paymentMethod === 'cod') {
        return sendResponse(res, {
            statusCode: StatusCodes.OK,
            success: true,
            message: 'Order placed successfully with Cash on Delivery!',
            data: {
                order: result,
                url: null // COD-তে কোনো পেমেন্ট গেটওয়ে লিঙ্ক থাকবে না
            },
        });
    }

    // --- ৪. যদি পেমেন্ট মেথড 'Online' হয় (SSLCommerz লজিক) ---
    
    // SSLCommerz-এ দেখানোর জন্য সব প্রোডাক্টের নাম একসাথে করছি
    const allProductNames = result.products
        .map((p: any) => p.productName)
        .join(', ');

    // SSLCommerz কনফিগারেশন ডাটা
    const paymentData = {
        total_amount: result.totalPrice,
        currency: 'BDT',
        tran_id: transactionId,
        success_url: `https://nature-nest-backend.onrender.com/api/v1/payment/success/${transactionId}`,
        fail_url: `https://nature-nest-backend.onrender.com/api/v1/payment/fail/${transactionId}`,
        cancel_url: `https://nature-nest-backend.onrender.com/api/v1/payment/cancel/${transactionId}`,
        shipping_method: 'Courier',
        product_name: allProductNames || 'Nature Nest Products',
        product_category: 'Nursery',
        product_profile: 'general',
        cus_name: result.name,
        cus_email: result.email,
        cus_add1: result.address,
        cus_city: 'Bangladesh',
        cus_country: 'Bangladesh',
        cus_phone: result.phone,

        ship_name: result.name,      
        ship_add1: result.address,   
        ship_city: 'Bangladesh',
        ship_state: 'Bangladesh',
        ship_postcode: 1000,
        ship_country: 'Bangladesh',
    };

    const isLive = process.env.SSL_IS_LIVE === 'true'; 

    const sslcz = new SSLCommerzPayment(
        process.env.SSL_STORE_ID,
        process.env.SSL_STORE_PASS,
        isLive 
    );

    // SSLCommerz গেটওয়ে ইনিশিয়ালাইজ করা
    const apiResponse = await sslcz.init(paymentData);

    if (apiResponse?.GatewayPageURL) {
        sendResponse(res, {
            statusCode: StatusCodes.OK,
            success: true,
            message: 'Order created and payment initialized!',
            data: {
                order: result,
                url: apiResponse.GatewayPageURL // ফ্রন্টএন্ড এই লিঙ্কে রিডাইরেক্ট করবে
            },
        });
    } else {
        console.error("SSLCommerz Initialization Failed:", apiResponse);
        res.status(StatusCodes.BAD_REQUEST).json({
            success: false,
            message: apiResponse?.failedreason || "Payment initiation failed.",
            data: apiResponse
        });
    }
});

// ২. সব অর্ডার দেখার জন্য
const getAllOrders = catchAsync(async (req, res) => {
    const { email } = req.query as { email: string };
    const result = await OrderServices.getAllOrdersFromDB(email);

    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: email ? 'Orders fetched for user!' : 'All orders fetched!',
        data: result,
    });
});

// ৩. ইমেইল দিয়ে স্পেসিফিক ইউজারের অর্ডার দেখা
const getOrdersByEmail = catchAsync(async (req, res) => {
    const { email } = req.params;
    const result = await OrderServices.getAllOrdersFromDB(email);

    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: 'User orders fetched successfully!',
        data: result,
    });
});

// ৪. সিঙ্গেল অর্ডার আইডি দিয়ে দেখা
const getSingleOrder = catchAsync(async (req, res) => {
    const { orderId } = req.params;
    const result = await OrderServices.getSingleOrderFromDB(orderId);

    if (!result) {
        return res.status(StatusCodes.NOT_FOUND).json({
            success: false,
            message: 'Order not found',
        });
    }

    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: 'Order fetched successfully!',
        data: result,
    });
});


const updateOrderStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await OrderServices.updateOrderStatusIntoDB(id, req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Order status updated successfully!',
    data: result,
  });
});

const removeItem = catchAsync(async (req, res) => {
  const { orderId } = req.params;
  const { productId } = req.body; // productId sent from frontend

  const result = await OrderServices.removeItemFromOrderInDB(orderId, productId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Item removed and total price updated successfully!',
    data: result,
  });
});


export const pushToCourier = catchAsync(async (req, res) => {
    const { orderId } = req.params;
    
    // সার্ভিস কল করা হচ্ছে যা এখন স্ট্যাটাসও আপডেট করবে
    const result = await OrderServices.sendToSteadfast(orderId);

    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: 'Order successfully pushed to courier and marked as shipped!',
        data: result,
    });
});

const steadfastWebhook = catchAsync(async (req, res) => {
    await OrderServices.handleSteadfastWebhook(req.body);

    res.status(200).json({
        success: true,
        message: 'Status synchronized successfully',
    });
});


export const OrderControllers = {
    createOrder,
    getAllOrders,
    getSingleOrder,
    getOrdersByEmail,
    updateOrderStatus,
    removeItem,
    pushToCourier,
    steadfastWebhook
};