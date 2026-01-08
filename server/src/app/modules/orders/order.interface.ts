import { Types } from 'mongoose';

// প্রতিটি প্রোডাক্টের জন্য আলাদা টাইপ (এটি আপনার ইন্টারফেস ফাইলের উপরেই লিখুন)
export type TOrderProduct = {
  productId: Types.ObjectId;
  productName?: string; // এটি ব্যাকএন্ড থেকে ডাটাবেজ দেখে সেট করা হবে
  price: number;        // ওই সময়ের প্রোডাক্টের দাম
  quantity: number;     // কয়টি গাছ কিনছে
};

export type Order = {
  // ১. ইউজারের তথ্য
  email: string;
  name: string; 
  phone: string;
  address: string;

  trackingCode?: string;

  // ২. প্রোডাক্টের তথ্য (এখন এটি একটি অ্যারে)
  // যদি ১টি গাছ কিনে তবে অ্যারেতে ১টি অবজেক্ট থাকবে, আর কার্ট থেকে কিনলে অনেকগুলো
  products: TOrderProduct[]; 
  
  // ৩. পেমেন্ট ও ক্যালকুলেশন
  totalPrice: number;     // সব প্রোডাক্টের মোট দাম
  tran_id?: string; // এখানে '?' দিন কারণ COD-তে শুরুতে এটি থাকে না
  paymentMethod: 'cod' | 'online';        // SSLCommerz ট্রানজেকশন আইডি
  deliveryCharge: number;
  
  // ৪. স্ট্যাটাস ম্যানেজমেন্ট
  paymentStatus: 'pending' | 'paid' | 'failed' | 'cancelled';
  orderStatus: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
};

export interface TSteadfastWebhookPayload {
  order_id: string;        
  status: string;          
  tracking_code: string;   
  recipient_phone: string;
  cod_amount: number;
}

export interface TSteadfastResponse {
  status: number;
  consignment: {
    consignment_id: number;
  };
  errors?: string;
}

export interface TSteadfastErrorBody {
  message?: string;
  errors?: string;
}