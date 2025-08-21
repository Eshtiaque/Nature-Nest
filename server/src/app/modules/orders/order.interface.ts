import {  Types } from 'mongoose';

export type Order = {
  email: string;
  productId: Types.ObjectId;  // Use ObjectId type for productId
  price: number;
  quantity: number;
};
