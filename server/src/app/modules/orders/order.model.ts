import { Schema, model } from 'mongoose';
import { Order, TOrderProduct } from './order.interface';

// প্রতিটি প্রোডাক্টের জন্য আলাদা সাব-স্কিমা
const orderProductSchema = new Schema<TOrderProduct>({
  productId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Product', 
    required: [true, 'Product ID is required'],
  },
  productName: {
    type: String,
    // এটি ব্যাকএন্ডে সার্ভিস থেকে সেট হবে, তাই রিকোয়ার্ড না দিলেও চলে
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
  },
  quantity: {
    type: Number,
    required: [true, 'Product quantity is required'],
  },
});

const orderSchema = new Schema<Order>({
  // ১. ইউজারের তথ্য
  email: {
    type: String,
    required: [true, 'Email is required'],
  },
  name: {
    type: String,
    required: [true, 'Customer name is required'],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required for delivery'],
  },
  address: {
    type: String,
    required: [true, 'Shipping address is required'],
  },

  // ২. প্রোডাক্টের তথ্য (এখন এটি একটি অ্যারে)
  products: {
    type: [orderProductSchema],
    required: [true, 'At least one product is required'],
  },

  // ৩. ক্যালকুলেশন ও পেমেন্ট
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
  },
  
deliveryCharge: {
        type: Number,
        required: [true, 'Delivery charge is required'],
        default: 100
    },
  paymentMethod: {
    type: String,
    enum: ['cod', 'online'],
    required: [true, 'Payment method is required'],
  },
  tran_id: {
    type: String,
    required: false,
  },
  trackingCode: {
    type: String,
    default: '', 
  },
  // ৪. স্ট্যাটাস ম্যানেজমেন্ট
  paymentStatus: {
    type: String,
    enum: {
      values: ['pending', 'paid', 'failed', 'cancelled'],
      message: '{VALUE} is not a valid payment status',
    },
    default: 'pending',
  },
  orderStatus: {
    type: String,
    enum: {
      values: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned', 'on-hold'],
      message: '{VALUE} is not a valid order status',
    },
    default: 'pending',
  },
},
{
  timestamps: true, 
});



export const OrderModel = model<Order>('Order', orderSchema);