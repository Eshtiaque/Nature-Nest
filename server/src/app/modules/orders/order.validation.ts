import { z } from 'zod';

// প্রতিটি প্রোডাক্টের জন্য আলাদা ভ্যালিডেশন স্কিমা
const orderProductValidationSchema = z.object({
  productId: z.string({
    required_error: "Product ID is required",
  }),
  price: z
    .number()
    .min(1, { message: 'Price must be at least 1' })
    .max(99999, { message: 'Price cannot exceed 99999' }),
  quantity: z
    .number()
    .min(1, { message: 'Quantity must be at least 1' })
    .max(999, { message: 'Quantity cannot exceed 999' }),
  productName: z.string().optional(),
});

const orderValidationSchema = z.object({
  body: z.object({
    // ১. ইউজারের বেসিক তথ্য
    email: z
      .string()
      .min(5, { message: 'Email must be at least 5 characters' })
      .max(50, { message: 'Email cannot exceed 50 characters' })
      .email({ message: 'Invalid email format' }),
    name: z
      .string()
      .min(2, { message: 'Name must be at least 2 characters' })
      .max(100, { message: 'Name cannot exceed 100 characters' }),
    phone: z
      .string()
      .min(11, { message: 'Phone number must be at least 11 digits' })
      .max(15, { message: 'Phone number cannot exceed 15 digits' }),
    address: z
      .string()
      .min(10, { message: 'Address must be at least 10 characters long' }),

    // ২. আপডেট: এখন এটি একটি প্রোডাক্টের অ্যারে (Cart Support)
    products: z.array(orderProductValidationSchema).nonempty({
      message: "At least one product is required in the order",
    }),

    // ৩. মোট টাকার হিসাব
    totalPrice: z.number().min(1, { message: 'Total price must be at least 1' }),
    paymentMethod: z.enum(['cod', 'online']),

    // ৪. সার্ভার সাইড ফিল্ড (অপশনাল)
    tran_id: z.string().optional(),
    paymentStatus: z.enum(['pending', 'paid', 'failed', 'cancelled']).optional(),
    orderStatus: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']).optional(),
  }),
});

export default orderValidationSchema;