import { Types } from "mongoose";

// Interface for a product inside the cart (unpopulated)
export interface ICartProduct {
  productId: Types.ObjectId; // Reference to the Product model
  quantity: number;          // Quantity of this product in the cart
}

// Interface for a product inside the cart (populated)
export interface IPopulatedCartProduct {
  productId: {
    _id: Types.ObjectId;
    price: number;
    // Add other fields as needed from Product model
  };
  quantity: number;
}

// Interface for the cart (unpopulated)
export interface IMyCart {
  _id: Types.ObjectId;
  userEmail: string;          // Email of the user instead of user reference
  products: ICartProduct[];   // Array of products in the cart
  totalPrice: number;         // Total price of the cart
  createdAt?: Date;           // Creation timestamp
  updatedAt?: Date;           // Update timestamp
}

// Interface for the cart (populated)
export interface IPopulatedMyCart {
  _id: Types.ObjectId;
  userEmail: string;          // Email of the user instead of user reference
  products: IPopulatedCartProduct[]; // Array of products in the cart
  totalPrice: number;         // Total price of the cart
  createdAt?: Date;           // Creation timestamp
  updatedAt?: Date;           // Update timestamp
}
