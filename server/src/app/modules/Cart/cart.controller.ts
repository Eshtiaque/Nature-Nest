/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from "express";
import { CartService } from "./cart.service";
import { MyCart } from "./cart.model";
import { IPopulatedMyCart } from "./cart.interface";

export const CartController = {
  async addToCart(req: Request, res: Response) {
    try {
      const { userEmail, productId, quantity } = req.body; // Use userEmail instead of userId
      console.log("Received userEmail:", userEmail);
      const result = await CartService.addToCart(userEmail, productId, quantity); // Pass userEmail to the service
      res.status(200).json({
        success: true,
        message: "Product added to cart successfully!",
        data: result,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  async getCartByUser(req: Request, res: Response) {
    try {
      const { userEmail } = req.params;

      // Validate email format (basic check, you can enhance this if needed)
      if (!userEmail || !/\S+@\S+\.\S+/.test(userEmail)) {
        return res.status(400).json({ success: false, message: "Invalid email format!" });
      }

      const cart = await CartService.getCartByUser(userEmail);

      if (!cart) {
        return res.status(404).json({ success: false, message: "Cart not found!" });
      }

      res.status(200).json({
        success: true,
        message: "Cart retrieved successfully!",
        data: cart,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

 
  // Clear the cart by userEmail
  async clearCart(req: Request, res: Response) {
    try {
      const { userEmail, productId } = req.body;

      // Find the cart and populate the productId
      const cart = await MyCart.findOne({ userEmail }).populate<IPopulatedMyCart>('products.productId');

      if (!cart) {
        return res.status(404).json({ success: false, message: "Cart not found" });
      }

      // Remove the specific product from the products array
      cart.products = cart.products.filter(
        (product) => product.productId._id.toString() !== productId
      );
      console.log(productId);

      // Calculate total price
      cart.totalPrice = cart.products.reduce((total, prod) => total + 
        (prod.productId.price * prod.quantity), 0);

      // Save the updated cart
      await cart.save();

      return res.status(200).json({ success: true, message: "Product removed from cart", data: cart });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Failed to remove product from cart", error });
    }
  }


};
