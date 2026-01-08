import { z } from 'zod';

// প্রতিটি প্রোডাক্টের জন্য ভ্যালিডেশন
const orderProductValidationSchema = z.object({
  productId: z.string({
    required_error: "Product ID is required",
  }),
  // price ব্যাকএন্ডে সেট হচ্ছে, তাই অপশনাল রাখা ভালো
  price: z.number().min(0).optional(), 
  quantity: z
    .number()
    .min(1, { message: 'Quantity must be at least 1' })
    .max(999, { message: 'Quantity cannot exceed 999' }),
  productName: z.string().optional(),
});

const orderValidationSchema = z.object({
  body: z.object({
    email: z
      .string()
      .min(5, { message: 'Email must be at least 5 characters' })
      .email({ message: 'Invalid email format' }),
    name: z
      .string()
      .min(2, { message: 'Name must be at least 2 characters' }),
    phone: z
      .string()
      .min(11, { message: 'Phone number must be at least 11 digits' })
      .max(15),
    address: z
      .string()
      .min(10, { message: 'Full address is required for delivery' }),

    products: z.array(orderProductValidationSchema).nonempty({
      message: "At least one product is required",
    }),

    totalPrice: z.number().min(0),
    deliveryCharge: z.number().min(0).optional(), // এটি যোগ করা হলো
    paymentMethod: z.enum(['cod', 'online']),

    // সার্ভার সাইড জেনারেটেড ডাটা
    tran_id: z.string().optional(),
    trackingCode: z.string().optional(), // এটি যোগ করা হলো
    paymentStatus: z.enum(['pending', 'paid', 'failed', 'cancelled']).optional(),
    orderStatus: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']).optional(),
  }),
});

export default orderValidationSchema;