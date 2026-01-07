import { Schema, model } from 'mongoose';

// Interface
export type TDeliverySetting = {
  insideDistrictName: string;
  insideDistrictPrice: number;
  outsideDistrictPrice: number;
};

// Schema
const deliverySettingSchema = new Schema<TDeliverySetting>({
  insideDistrictName: { type: String, default: 'Dhaka' },
  insideDistrictPrice: { type: Number, default: 100 },
  outsideDistrictPrice: { type: Number, default: 150 }
});

export const DeliverySetting = model<TDeliverySetting>('DeliverySetting', deliverySettingSchema);