import { Schema, model } from "mongoose";
import { IMyCart } from "./cart.interface";

// Define the schema for a product inside the cart
const CartProductSchema = new Schema(
  {
    productId: { 
      type: Schema.Types.ObjectId,
      ref: "Product", 
      required: true 
    },
    quantity: {
      type: Number,
      required: true, 
      min: 1
    },
  },
  { _id: false } // Ensure products don't have their own _id field
);

// Modify MyCart schema to use userEmail instead of user reference
const MyCartSchema = new Schema<IMyCart>(
  {
    userEmail: { 
      type: String, 
      required: true, 
      unique: true,  // Ensure each user has only one cart
    },

    products: { 
      type: [CartProductSchema], 
      required: true 
    },

    totalPrice: { 
      type: Number, 
      required: true, 
      default: 0 
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

// Export the model
export const MyCart = model<IMyCart>("MyCart", MyCartSchema);
