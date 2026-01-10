import { Request, Response } from 'express';
import { NotificationServices } from './notification.service';
import catchAsync from '../../utils/catchAsync';


// ১. সব নোটিফিকেশন আনা
const getNotifications = catchAsync(async (req: Request, res: Response) => {
  const result = await NotificationServices.getAdminNotificationsFromDB();

  res.status(200).json({
    success: true,
    message: 'Notifications fetched successfully!',
    data: result,
  });
});

// ২. নির্দিষ্ট নোটিফিকেশন Read মার্ক করা
const markRead = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await NotificationServices.markAsReadInDB(id);

  res.status(200).json({
    success: true,
    message: 'Notification marked as read',
    data: result,
  });
});

// ৩. সব নোটিফিকেশন একসাথে Read মার্ক করা
const markAllRead = catchAsync(async (req: Request, res: Response) => {
  await NotificationServices.markAllAsReadInDB();

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read successfully!',
    data: null,
  });
});

export const NotificationControllers = {
  getNotifications,
  markRead,
  markAllRead,
};