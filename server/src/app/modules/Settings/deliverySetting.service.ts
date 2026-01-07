import { TDeliverySetting } from './deliverySetting.interface';
import { DeliverySetting } from './deliverySetting.model';

// বর্তমান সেটিংস নিয়ে আসা
const getDeliverySettingFromDB = async () => {
  let result = await DeliverySetting.findOne();
  
  // যদি ডাটাবেজ একদম নতুন হয় এবং কোনো সেটিংস না থাকে, তবে একটি ডিফল্ট তৈরি করবে
  if (!result) {
    result = await DeliverySetting.create({
      insideDistrictName: 'Dhaka',
      insideDistrictPrice: 100,
      outsideDistrictPrice: 150,
    });
  }
  return result;
};

// সেটিংস আপডেট করা (এখানে একটি মাত্র অবজেক্টকেই আপডেট করা হবে)
const updateDeliverySettingIntoDB = async (payload: Partial<TDeliverySetting>) => {
  const result = await DeliverySetting.findOneAndUpdate(
    {}, // খালি অবজেক্ট মানে প্রথম যে ডাটা পাবে সেটাকেই ধরবে
    payload,
    {
      new: true,
      upsert: true, // ডাটা না থাকলে তৈরি করবে
      runValidators: true,
    }
  );
  return result;
};

export const DeliverySettingServices = {
  getDeliverySettingFromDB,
  updateDeliverySettingIntoDB,
};