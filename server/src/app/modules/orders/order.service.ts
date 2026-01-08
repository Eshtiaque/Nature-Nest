import { Types } from 'mongoose';
import { Product } from '../Product/Product.model';
import { DeliverySetting } from '../Settings/deliverySetting.model';
import { Order, TOrderProduct, TSteadfastErrorBody, TSteadfastResponse, TSteadfastWebhookPayload } from './order.interface';
import { OrderModel } from './order.model';
import axios from 'axios';


const createOrderIntoDB = async (orderData: Order) => {
  let calculatedTotalPrice = 0; 

  // ১. পরিবর্তন: ডাটাবেজ থেকে ডেলিভারি সেটিংস নিয়ে আসা
  const settings = await DeliverySetting.findOne();
  if (!settings) {
    throw new Error("Delivery settings not found in database!");
  }

  // ২. পরিবর্তন: এড্রেস চেক করে ডেলিভারি চার্জ নির্ধারণ করা
  // চেক করছি ইউজারের এড্রেসে অ্যাডমিনের সেট করা জেলার নাম (যেমন: Dhaka) আছে কি না
  const isInside = orderData.address.toLowerCase().includes(settings.insideDistrictName.toLowerCase());
  const currentDeliveryCharge = isInside ? settings.insideDistrictPrice : settings.outsideDistrictPrice;

  for (const item of orderData.products) {
    const product = await Product.findById(item.productId);

    if (!product) {
      throw new Error(`Product with ID ${item.productId} not found!`);
    }

    if (product.status === 'inactive' || product.quantity < item.quantity) {
      throw new Error(`Product '${product.name}' is unavailable or out of stock!`);
    }

    // ডাটাবেজ থেকে আসল দাম এবং নাম সেট করা
    item.price = product.price; 
    item.productName = product.name;

    calculatedTotalPrice += item.price * item.quantity;

    // স্টক কমানো
    const newQuantity = product.quantity - item.quantity;
    await Product.findByIdAndUpdate(item.productId, {
      quantity: newQuantity,
      status: newQuantity > 0 ? 'active' : 'inactive',
    });
  }

  // ৩. পরিবর্তন: ডাইনামিক চার্জ যোগ করে ফাইনাল প্রাইস সেট করা
  orderData.deliveryCharge = currentDeliveryCharge; 
  orderData.totalPrice = calculatedTotalPrice + currentDeliveryCharge;

  console.log("Calculated Subtotal:", calculatedTotalPrice);
  console.log("Applied Delivery Charge:", currentDeliveryCharge);
  console.log("Final Grand Total:", orderData.totalPrice);

  const result = await OrderModel.create(orderData);
  return result;
};

// ২. ইমেইল দিয়ে সব অর্ডার খুঁজে বের করা
const getAllOrdersFromDB = async (email: string): Promise<Order[] | null> => {
  const query = email ? { email: { $regex: new RegExp(email, 'i') } } : {};
  
  const result = await OrderModel.find(query)
    .populate('products.productId', 'name images')
    .sort({ createdAt: -1 });
    
  return result;
};

// ৩. একটি নির্দিষ্ট অর্ডার আইডি দিয়ে দেখা
const getSingleOrderFromDB = async (_id: string) => {
  const result = await OrderModel.findOne({ _id }).populate('products.productId', 'name');
  return result;
};

// ৪. retrieveOrdersFromDb ফাংশনটি const ব্যবহার করে ফিক্স করা হলো
const retrieveOrdersFromDb = async (email: string): Promise<{ data: Order[] | null; message: string }> => {
  try {
    // এখানে আলাদা let orders; না লিখে সরাসরি query জেনারেট করে const ব্যবহার করা হয়েছে
    const query = email ? { email: { $regex: new RegExp(email, 'i') } } : {};
    
    const orders = await OrderModel.find(query)
      .populate('products.productId', 'name')
      .sort({ createdAt: -1 });

    return {
      data: orders,
      message: email ? 'Orders fetched successfully for user email!' : 'Orders fetched successfully!',
    };
  } catch (error) {
    console.error('Error retrieving orders', error);
    return { data: null, message: 'Error retrieving orders' };
  }
};

const updatePaymentStatusIntoDB = async (tranId: string) => {
  const result = await OrderModel.findOneAndUpdate(
    { tran_id: tranId }, 
    { paymentStatus: 'paid' },
    { new: true }
  );
  return result;
};

const updateOrderStatusIntoDB = async (id: string, payload: { orderStatus: string }) => {
  const result = await OrderModel.findByIdAndUpdate(
    id, 
    { orderStatus: payload.orderStatus }, 
    { new: true } // এটি আপডেট হওয়া নতুন ডাটাটি রিটার্ন করবে
  ).populate('products.productId', 'name images');
  
  if (!result) {
    throw new Error('Order not found or could not be updated!');
  }
  
  return result;
};

const removeItemFromOrderInDB = async (orderId: string, productId: string) => {
 
  const order = await OrderModel.findById(orderId);
  
  if (!order) {
    throw new Error('Order not found!');
  }

 
  const itemToRemove = (order.products as TOrderProduct[]).find(
    (item) => item.productId.toString() === productId
  );

  if (!itemToRemove) {
    throw new Error('This product is not part of the order!');
  }

  // ৩. কত টাকা মাইনাস হবে তার হিসাব (দাম * পরিমাণ)
  const deductionAmount = itemToRemove.price * itemToRemove.quantity;

  // ৪. ডাটাবেজ আপডেট: $pull দিয়ে প্রোডাক্ট সরানো এবং $inc দিয়ে টোটাল প্রাইস কমানো
  const result = await OrderModel.findByIdAndUpdate(
    orderId,
    {
      $pull: { 
        products: { productId: new Types.ObjectId(productId) } 
      },
      $inc: { 
        totalPrice: -deductionAmount 
      }
    },
    { new: true } // আপডেট হওয়া লেটেস্ট ডাটা রিটার্ন করবে
  ).populate('products.productId', 'name images');

  return result;
};

const sendToSteadfast = async (orderId: string) => {
  if (!orderId || orderId.length !== 24) throw new Error('Invalid Order ID format!');
  const order = await OrderModel.findById(orderId);
  if (!order) throw new Error('Order not found!');

  const cashToCollect = order.paymentStatus?.toLowerCase() === 'paid' ? 0 : order.totalPrice;
  const payload = {
    invoice: order.tran_id,
    recipient_name: order.name,
    recipient_phone: order.phone,
    recipient_address: order.address,
    cod_amount: cashToCollect,
    note: "Handle with care - NatureNest"
  };

  const isLive = process.env.STEADFAST_LIVE === 'true';
  let consignmentId: string = ""; 

  if (isLive) {
    try {
      const config = {
        headers: {
    'Api-Key': process.env.STEADFAST_API_KEY?.trim() as string, 
    'Secret-Key': process.env.STEADFAST_SECRET_KEY?.trim() as string,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
      };

      console.log("Sending Payload:", payload);
console.log("API Key:", process.env.STEADFAST_API_KEY);
console.log("secret Key:", process.env.STEADFAST_SECRET_KEY);

      const response = await axios.post<TSteadfastResponse>(
        'https://portal.steadfast.com.bd/api/v1/create_order',
        payload,
        config
      );

      if (response.data.status === 200) {
        consignmentId = response.data.consignment.consignment_id.toString();
      } else {
        throw new Error(response.data.errors || "Steadfast API rejected the order.");
      }
    } catch (error: unknown) {
      let errorMessage = "Steadfast connection failed.";

      // ১. 'any' ছাড়া অবজেক্ট চেক করা (Type Guard)
      if (typeof error === 'object' && error !== null) {
        // আমরা এখানে একটি 'Inline Type' ডিফাইন করছি যাতে 'any' লিখতে না হয়
        const err = error as { 
          response?: { data?: TSteadfastErrorBody }; 
          message?: string 
        };

        if (err.response?.data) {
          errorMessage = err.response.data.message || err.response.data.errors || err.message || errorMessage;
        } else if (err.message) {
          errorMessage = err.message;
        }
      } 
      // ২. সাধারণ Error ইনস্ট্যান্স চেক
      else if (error instanceof Error) {
        errorMessage = error.message;
      }

      console.error("Final Error Message:", errorMessage);
      throw new Error(errorMessage);
    }
  } else {
    consignmentId = `DUMMY-${Math.floor(100000 + Math.random() * 900000)}`;
  }

  const updatedOrder = await OrderModel.findByIdAndUpdate(
    orderId,
    { orderStatus: 'shipped', trackingCode: consignmentId },
    { new: true }
  );

  return {
    success: true,
    message: isLive ? "Order pushed to Steadfast (Live)" : "Order marked as Shipped (Dummy)",
    trackingCode: consignmentId,
    data: updatedOrder
  };
};

const handleSteadfastWebhook = async (payload: TSteadfastWebhookPayload) => {
    const { order_id, status, tracking_code } = payload; 

    let internalStatus: string;

    switch (status) {
        case 'delivered':
            internalStatus = 'delivered';
            break;
        case 'cancelled':
            internalStatus = 'cancelled';
            break;
        case 'returned':
        case 'return':
            internalStatus = 'returned';
            break;
        case 'hold':
            internalStatus = 'on-hold';
            break;
        default:
            internalStatus = 'shipped'; 
    }

    const result = await OrderModel.findOneAndUpdate(
        { tran_id: order_id }, 
        { 
            orderStatus: internalStatus,
            trackingCode: tracking_code 
        },
        { new: true }
    );

    if (!result) {
        console.error(`Webhook Error: Order ${order_id} not found in database!`);
        return null;
    }

    console.log(`Order ${order_id} updated: Status -> ${internalStatus}, Tracking -> ${tracking_code}`);
    return result;
};

export const OrderServices = {
  createOrderIntoDB,
  getAllOrdersFromDB,
  retrieveOrdersFromDb,
  getSingleOrderFromDB,
  updatePaymentStatusIntoDB,
  updateOrderStatusIntoDB,
  removeItemFromOrderInDB,
  sendToSteadfast,
  handleSteadfastWebhook,
};