import { NotificationModel } from './notification.model';

// ১. সিস্টেমের ভেতর থেকে নোটিফিকেশন ক্রিয়েট করার জন্য (Internal use)
const createNotification = async (payload: { message: string, type: string, link?: string }) => {
  const result = await NotificationModel.create(payload);
  return result;
};

// ২. অ্যাডমিন ড্যাশবোর্ডের জন্য সব নোটিফিকেশন আনা
const getAdminNotificationsFromDB = async () => {
  return await NotificationModel.find().sort({ createdAt: -1 }).limit(30);
};

// ৩. নোটিফিকেশন পড়ার পর 'isRead' ট্রু করা
const markAsReadInDB = async (id: string) => {
  return await NotificationModel.findByIdAndUpdate(id, { isRead: true }, { new: true });
};

// ৪. সব নোটিফিকেশন একসাথে 'Read' মার্ক করা
const markAllAsReadInDB = async () => {
  return await NotificationModel.updateMany({ isRead: false }, { isRead: true });
};

export const NotificationServices = {
  createNotification,
  getAdminNotificationsFromDB,
  markAsReadInDB,
  markAllAsReadInDB
};