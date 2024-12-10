import express from "express";
import { CartController } from "./cart.controller";

const router = express.Router();

router.post("/add", CartController.addToCart);          // Add to cart
router.get("/:userEmail", CartController.getCartByUser);  // Get cart by email
router.delete("/:userEmail", CartController.clearCart);   // Clear cart by email

export const CartRoutes = router;
