import { Types } from "mongoose";
import { Product } from "../Product/Product.model"; // Assuming you have a Product model
import { MyCart } from "./cart.model";
import { IMyCart } from "./cart.interface";

export const CartService = {
  // Function to add a product to the cart
  async addToCart(userEmail: string, productId: string, quantity: number): Promise<IMyCart | string> {
    // Find the cart for the user based on email
    let cart = await MyCart.findOne({ userEmail });
  
    if (cart) {
      // Check if the product already exists in the cart
      const productIndex = cart.products.findIndex(
        (item) => item.productId.toString() === productId
      );
  
      if (productIndex > -1) {
        // Product already in cart, return a warning message
        return "Product is already in your cart!";
      } else {
        // Product does not exist, add to cart
        cart.products.push({ productId: new Types.ObjectId(productId), quantity });
      }
    } else {
      // Create a new cart for the user with email as the identifier
      cart = new MyCart({
        userEmail,  // Use email instead of _id
        products: [{ productId: new Types.ObjectId(productId), quantity }],
        totalPrice: 0, // Total price will be calculated later
      });
    }
  
    // Recalculate total price
    cart.totalPrice = await CartService.calculateTotalPrice(cart.products);
  
    // Save the cart with updated totalPrice
    return await cart.save();
    
  },
  

// Helper function to calculate total price (keep this as is)
async calculateTotalPrice(products: { productId: Types.ObjectId; quantity: number }[]): Promise<number> {
  let total = 0;

  for (const item of products) {
    const product = await Product.findById(item.productId);
    if (product) {
      total += product.price * item.quantity;
    }
  }

  return total;
},

  // Function to get the cart by user ID
  // async getCartByUserId(userId: string): Promise<IMyCart | null> {
  //   const cart = await MyCart.findOne({ user: new Types.ObjectId(userId) })
  //     .populate("products.productId") // Populate product details if needed
  //     .exec();
  //   return cart;
  // },

   // Function to clear the cart for a user
  //  async clearCartById(userId: string): Promise<void> {
  //   await MyCart.findOneAndUpdate(
  //     { user: new Types.ObjectId(userId) },
  //     { products: [], totalPrice: 0 },
  //     { new: true }
  //   );
  // },


 // Function to get the cart by userEmail
 async getCartByUser(userEmail: string) {
  const cart = await MyCart.findOne({ userEmail }) // Use email in the query
    .populate("products.productId")
    .exec();
  return cart;
},


   // Function to clear the cart by userEmail
   async clearCart(userEmail: string) {
    await MyCart.findOneAndUpdate(
      { userEmail },
      { products: [], totalPrice: 0 },
      { new: true }
    );
  },


 
};
