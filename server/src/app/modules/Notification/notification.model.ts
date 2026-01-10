import { Schema, model } from 'mongoose';
import { TNotification } from './notification.interface';

const notificationSchema = new Schema<TNotification>({
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['new_order', 'low_stock', 'cancelled', 'refund', 'payment'], 
    required: true 
  },
  isRead: { type: Boolean, default: false },
  link: { type: String },
}, { 
  timestamps: true 
});

export const NotificationModel = model<TNotification>('Notification', notificationSchema);