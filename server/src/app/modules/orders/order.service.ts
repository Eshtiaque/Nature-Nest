import { Types } from 'mongoose';
import { Product } from '../Product/Product.model';
import { DeliverySetting } from '../Settings/deliverySetting.model';
import { Order, TOrderProduct, TSteadfastWebhookPayload } from './order.interface';
import { OrderModel } from './order.model';
import config from '../../config';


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

  await Product.findByIdAndUpdate(productId, {
    $inc: { quantity: itemToRemove.quantity },
    $set: { status: 'active' } 
  });

  
  const deductionAmount = itemToRemove.price * itemToRemove.quantity;

  const updatedOrder = await OrderModel.findByIdAndUpdate(
    orderId,
    {
      $pull: { products: { productId: new Types.ObjectId(productId) } },
      $inc: { totalPrice: -deductionAmount }
    },
    { new: true }
  ).populate('products.productId', 'name images');

  if (!updatedOrder || updatedOrder.products.length === 0) {
    await OrderModel.findByIdAndDelete(orderId);
    console.log(`🗑️ Order ${orderId} deleted because it became empty.`);
    return { orderDeleted: true, data: null };
  }

  return { orderDeleted: false, data: updatedOrder };
};

const sendToSteadfast = async (orderId: string) => {
  if (!orderId || orderId.length !== 24) throw new Error('Invalid Order ID format!');
  const order = await OrderModel.findById(orderId);
  if (!order) throw new Error('Order not found!');

  const cashToCollect = order.paymentStatus?.toLowerCase() === 'paid' ? 0 : order.totalPrice;
  
  const payload = {
    invoice: `NN${Date.now().toString().slice(-8)}`, 
    recipient_name: order.name.trim().substring(0, 100),
    recipient_phone: order.phone.replace(/\D/g, '').slice(-11), 
    recipient_address: order.address.trim().substring(0, 250).replace(/,+/g, ','), 
    cod_amount: Math.trunc(Number(cashToCollect)), 
    note: "NatureNest Order"
  };

  const { isLive, apiKey, secretKey, baseUrl } = config.steadfast;

  console.log("🛠️ Config Check:", { isLive, keyLength: apiKey?.length, url: baseUrl });

  let finalTrackingCode: string = ""; 

  if (isLive) {
    try {
      const response = await fetch(`${baseUrl}/create_order`, {
        method: 'POST',
        headers: {
          'Api-Key': apiKey as string,
          'Secret-Key': secretKey as string,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const responseText = await response.text();
      let data;
      
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error("❌ API returned non-JSON response:", responseText);
        throw new Error("Courier API returned an invalid format. Check console.");
      }

      if (data && data.status === 200) {
        finalTrackingCode = data.consignment.tracking_code;
      } else {
        console.error("❌ Steadfast Reject Message:", data);
        throw new Error(data.message || data.errors || "Validation Failed");
      }
    } 
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    catch (error: any) {
      console.error("❌ Critical Live Error:", error.message);
      throw new Error(error.message);
    }
  } else {
    finalTrackingCode = `DUMMY-${Math.floor(100000 + Math.random() * 900000)}`;
    console.log("🛠️ Running in DUMMY mode.");
  }

  const updatedOrder = await OrderModel.findByIdAndUpdate(
    orderId,
    { orderStatus: 'shipped', trackingCode: finalTrackingCode },
    { new: true }
  );

  return { 
    success: true, 
    trackingCode: finalTrackingCode, 
    data: updatedOrder,
    isDummy: !isLive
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