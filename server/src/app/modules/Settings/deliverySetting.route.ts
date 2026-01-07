import express from 'express';
import { DeliverySettingControllers } from './deliverySetting.controller';

const router = express.Router();

router.get('/', DeliverySettingControllers.getDeliverySetting);

// এটি শুধুমাত্র অ্যাডমিন এক্সেস করতে পারবে এমন মিডলওয়্যার দিতে পারেন
router.patch('/update', DeliverySettingControllers.updateDeliverySetting);

export const DeliverySettingRoutes = router;