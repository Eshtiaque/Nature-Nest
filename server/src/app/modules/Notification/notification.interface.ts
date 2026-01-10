export type TNotificationType = 'new_order' | 'low_stock' | 'cancelled' | 'refund' | 'payment';

export interface TNotification {
  message: string;
  type: TNotificationType;
  isRead: boolean;
  link?: string;
  createdAt: Date;
  updatedAt: Date;
}