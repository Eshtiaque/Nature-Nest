import { Product } from '../Product/Product.model';
import { Order } from './order.interface';
import { OrderModel } from './order.model';


const createOrderIntoDB = async (orderData: Order) => {
  let calculatedTotalPrice = 0; 

  for (const item of orderData.products) {
    const product = await Product.findById(item.productId);

    if (!product) {
      throw new Error(`Product with ID ${item.productId} not found!`);
    }

    if (product.status === 'inactive' || product.quantity < item.quantity) {
      throw new Error(`Product '${product.name}' is unavailable or out of stock!`);
    }

    // *** ম্যাজিক এখানে: ডাটাবেজ থেকে আসল দাম এবং নাম সেট করা হচ্ছে ***
    item.price = product.price; 
    item.productName = product.name;

    // মোট দামের সাথে এই আইটেমের দাম যোগ করা
    calculatedTotalPrice += item.price * item.quantity;

    // স্টক কমানো
    const newQuantity = product.quantity - item.quantity;
    await Product.findByIdAndUpdate(item.productId, {
      quantity: newQuantity,
      status: newQuantity > 0 ? 'active' : 'inactive',
    });
  }

  // অর্ডারের ফাইনাল totalPrice সেট করে দেওয়া
  orderData.totalPrice = calculatedTotalPrice;

  // এখন ডাটাবেজে সেভ করা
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

export const OrderServices = {
  createOrderIntoDB,
  getAllOrdersFromDB,
  retrieveOrdersFromDb,
  getSingleOrderFromDB,
  updatePaymentStatusIntoDB
};