import express from 'express';
import { NotificationControllers } from './notification.controller';

const router = express.Router();

router.get('/', NotificationControllers.getNotifications);
router.patch('/read-all', NotificationControllers.markAllRead);
router.patch('/:id', NotificationControllers.markRead);

export const NotificationRoutes = router;