import { Types } from "mongoose";

// Interface for a product inside the cart
export interface ICartProduct {
  productId: Types.ObjectId; // Reference to the Product model
  quantity: number;          // Quantity of this product in the cart
}

// Interface for the cart
export interface IMyCart {
  _id: Types.ObjectId;
  userEmail: string;          // Email of the user instead of user reference
  products: ICartProduct[];   // Array of products in the cart
  totalPrice: number;         // Total price of the cart
  createdAt?: Date;           // Creation timestamp
  updatedAt?: Date;           // Update timestamp
}
