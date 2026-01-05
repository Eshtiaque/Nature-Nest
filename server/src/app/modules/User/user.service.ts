import config from "../../config";
import { TUser } from "./user.interface";
import { User } from "./user.model";
// import { generateStudentId, generatedAdminId } from "./user.utils";
// import mongoose from "mongoose";
// import { StatusCodes } from "http-status-codes";
// import AppError from "../../errors/AppErrors";
// import { Admin } from "../Admin/admin.model";
// import { TAdmin } from "../Admin/admin.interface";
import { TCustomer } from "../Ucustomer/ucustomer.interface";
import { Customer } from "../Ucustomer/ucustomer.model";
import AppError from "../../errors/AppErrors";
import { StatusCodes } from "http-status-codes";
import { TAdmin } from "../Admin/Admin.interface";
import { generateCustomerId, generatedAdminId } from "./user.utils";
import { Admin } from "../Admin/Admin.model";
import mongoose from "mongoose";

const getSingleUserFromDB = async (email: string) => {
  const cleanEmail = email.trim();
  console.log("Fetching profile for email:", cleanEmail);

  const result = await Customer.findOne({ 
    email: { $regex: new RegExp(`^${cleanEmail}$`, 'i') } 
  }).populate('user');

  if (!result) {
    const adminResult = await Admin.findOne({ 
        email: { $regex: new RegExp(`^${cleanEmail}$`, 'i') } 
    }).populate('user');
    
    if(!adminResult) {
        console.log("No Customer or Admin found in DB for:", cleanEmail);
        return null;
    }
    return adminResult;
  }

  console.log("Database result found for Profile:", result.name); 
  return result;
};

// Creating a student in the database
const createCustomerIntoDB = async (password: string, payload: TCustomer) => {
  // ১. userData তৈরি (Partial ব্যবহার করা হয়েছে যেন সব ফিল্ড না দিলেও এরর না দেয়)
  const userData: Partial<TUser> = {};

  userData.password = password || (config.default_pass as string);
  userData.role = "customer";
  userData.email = payload.email; // এখন আর এরর দিবে না

  console.log("FINAL USER DATA BEFORE DB SAVE:", userData);

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // ২. কাস্টম আইডি জেনারেট করা
    userData.id = await generateCustomerId();

    // ৩. ইউজার তৈরি (Transaction এর জন্য Array ব্যবহার করতে হয়)
    const newUser = await User.create([userData], { session });

    if (!newUser.length) {
      throw new AppError(StatusCodes.BAD_REQUEST, "Failed to create user");
    }

    // ৪. কাস্টমার ডাটাতে রেফারেন্স এবং আইডি সেট করা
    payload.id = newUser[0].id; // "0020" এর মতো আইডি
    payload.user = newUser[0]._id; // MongoDB ObjectId (Reference)

    const newCustomer = await Customer.create([payload], { session });

    if (!newCustomer.length) {
      throw new AppError(StatusCodes.BAD_REQUEST, "Failed to create customer");
    }

    await session.commitTransaction();
    await session.endSession();

    return newCustomer[0];
  } catch (err: unknown) {
    await session.abortTransaction();
    await session.endSession();
    throw new AppError(StatusCodes.BAD_REQUEST, (err as Error).message || "Failed to create user and customer");
  }
};

// Creating an admin in the database
const createAdminIntoDB = async (password: string, payload: TAdmin) => {
  const userData: Partial<TUser> = {};
  userData.password = password || (config.default_pass as string);
  userData.role = 'admin';
  userData.email = payload.email;

  console.log("Data going to DB:", userData);

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    userData.id = await generatedAdminId();

    const newUser = await User.create([userData], { session });

    if (!newUser.length) {
      throw new AppError(StatusCodes.BAD_REQUEST, "Failed to create user");
    }

    payload.id = newUser[0].id;
    payload.user = newUser[0]._id;

    const newAdmin = await Admin.create([payload], { session });

    if (!newAdmin.length) {
      throw new AppError(StatusCodes.BAD_REQUEST, "Failed to create admin");
    }

    await session.commitTransaction();
    await session.endSession();

    return newAdmin[0];
  } catch (err: unknown) {
    await session.abortTransaction();
    await session.endSession();
    throw new AppError(StatusCodes.BAD_REQUEST, (err as Error).message || "Failed to create admin");
  }
};


// ১. আপডেটের জন্য একটি স্পেসিফিক ইন্টারফেস তৈরি করুন
interface TUserProfileUpdate {
  name?: string;
  phone?: string | number;
  image?: string;
}

const updateUserInDB = async (email: string, payload: TUserProfileUpdate) => {
  const cleanEmail = email.trim();

  // ২. টাইপ অনুযায়ী ডাটা প্রসেস করা
  const updateData: TUserProfileUpdate = {};
  if (payload.name) updateData.name = payload.name;
  if (payload.phone) updateData.phone = Number(payload.phone);
  if (payload.image) updateData.image = payload.image;

  // ৩. ইউজার খোঁজা
  const user = await User.findOne({ 
    email: { $regex: new RegExp(`^${cleanEmail}$`, 'i') } 
  });

  if (!user) {
    // গুগল ইউজারের জন্য কাস্টমার প্রোফাইল তৈরি (Upsert)
    return await Customer.findOneAndUpdate(
      { email: { $regex: new RegExp(`^${cleanEmail}$`, 'i') } },
      { 
        $set: updateData, 
        $setOnInsert: { email: cleanEmail.toLowerCase(), role: 'customer' } 
      },
      { new: true, upsert: true, runValidators: true }
    );
  }

  // ৪. রোল অনুযায়ী সঠিক কালেকশনে আপডেট করা
  let result;
  if (user.role === 'admin') {
    result = await Admin.findOneAndUpdate(
      { user: user._id },
      { $set: updateData },
      { new: true, runValidators: true, upsert: true }
    );
  } else {
    result = await Customer.findOneAndUpdate(
      { user: user._id },
      { $set: updateData },
      { new: true, runValidators: true, upsert: true }
    );
  }

  return result;
};


const deleteUserByEmailFromDB = async (email: string) => {
  const cleanEmail = email.trim();
  console.log("--- Deleting Process Started ---");
  console.log("Target Email:", cleanEmail);

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // ১. প্রথমে কাস্টমার কালেকশনে খুঁজুন (যেখানে ইমেইল আছে)
    const customer = await Customer.findOne({ 
      email: { $regex: new RegExp(`^${cleanEmail}$`, 'i') } 
    }).session(session);

    // ২. যদি কাস্টমার না পাওয়া যায়, তবে এডমিন কালেকশনে খুঁজুন
    let userId = customer?.user;
    let role = 'customer';

    if (!customer) {
        const admin = await Admin.findOne({ 
          email: { $regex: new RegExp(`^${cleanEmail}$`, 'i') } 
        }).session(session);
        
        if (!admin) {
            console.log("Error: No Customer or Admin found with this email");
            throw new AppError(StatusCodes.NOT_FOUND, 'User profile not found in database!');
        }
        
        userId = admin.user;
        role = 'admin';
    }

    // ৩. সিকিউরিটি চেক: এডমিন ডিলিট করা যাবে না
    if (role === 'admin') {
      throw new AppError(StatusCodes.FORBIDDEN, 'Security Alert: Admins cannot be deleted!');
    }

    // ৪. কাস্টমার প্রোফাইল ডিলিট করা
    await Customer.deleteOne({ email: { $regex: new RegExp(`^${cleanEmail}$`, 'i') } }).session(session);
    console.log("Customer Profile Deleted");

    // ৫. মেইন ইউজার (Account) ডিলিট করা
    const result = await User.deleteOne({ _id: userId }).session(session);
    console.log("User Account Deleted. Result:", result);

    await session.commitTransaction();
    return result;

  } catch (err: unknown) {
    await session.abortTransaction();
    console.error("Delete Error in Service:", err);
    if (err instanceof AppError) throw err;
    throw new AppError(StatusCodes.INTERNAL_SERVER_ERROR, 'Failed to delete user');
  } finally {
    await session.endSession();
  }
};

const getAllUsersFromDB = async () => {
  const result = await User.aggregate([
    {
      $lookup: {
        from: 'customers',
        localField: '_id',
        foreignField: 'user',
        as: 'customerProfile',
      },
    },
    {
      $lookup: {
        from: 'admins',
        localField: '_id',
        foreignField: 'user',
        as: 'adminProfile',
      },
    },
    {
      $lookup: {
        from: 'mycarts',
        localField: 'email',
        foreignField: 'userEmail',
        as: 'userCart',
      },
    },
    { $unwind: { path: '$userCart', preserveNullAndEmptyArrays: true } },

    // পপুলেট করার লজিক (null চেক সহ)
    {
      $lookup: {
        from: 'products',
        let: { 
          // এখানে চেক করা হচ্ছে: যদি products না থাকে তবে খালি অ্যারে [] নিবে
          cartProductIds: { $ifNull: ['$userCart.products.productId', []] } 
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $in: [
                  { $toString: '$_id' }, 
                  { $map: { input: '$$cartProductIds', as: 'pId', in: { $toString: '$$pId' } } }
                ]
              }
            }
          }
        ],
        as: 'matchedProducts',
      },
    },

    {
      $project: {
        _id: 1,
        email: 1,
        role: 1,
        createdAt: 1,
        details: {
          $ifNull: [
            { $arrayElemAt: ['$customerProfile', 0] },
            { $arrayElemAt: ['$adminProfile', 0] },
          ],
        },
        cartDetails: {
          totalPrice: { $ifNull: ['$userCart.totalPrice', 0] },
          // ম্যাপ করার সময়ও চেক করা হচ্ছে যেন products না থাকলে এরর না দেয়
          products: {
            $map: {
              input: { $ifNull: ['$userCart.products', []] },
              as: 'cartItem',
              in: {
                quantity: '$$cartItem.quantity',
                product: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: '$matchedProducts',
                        as: 'p',
                        cond: { $eq: [{ $toString: '$$p._id' }, { $toString: '$$cartItem.productId' }] },
                      },
                    },
                    0,
                  ],
                },
              },
            },
          },
        },
      },
    },
  ]);
  return result;
};

// user.service.ts


const changeUserRoleInDB = async (email: string, newRole: 'admin' | 'customer') => {
  const session = await mongoose.startSession();
  
  // ১. ভেরিয়েবলটি try ব্লকের উপরে ডিক্লেয়ার করুন যেন catch ব্লক এটি পায়
  let newId: string = ''; 

  try {
    session.startTransaction();

    const user = await User.findOne({ email }).session(session);
    if (!user) {
      throw new AppError(StatusCodes.NOT_FOUND, "User not found!");
    }

    const oldRole = user.role;
    newId = user.id; // এখানে ভ্যালু এসাইন করুন

    if (oldRole === newRole) {
      throw new AppError(StatusCodes.BAD_REQUEST, `User is already an ${newRole}`);
    }

    // ২. মাইগ্রেশন লজিক
    if (oldRole === 'customer' && newRole === 'admin') {
      newId = await generatedAdminId(); 

      const customerData = await Customer.findOne({ user: user._id }).session(session);
      if (!customerData) throw new AppError(StatusCodes.NOT_FOUND, "Customer profile not found!");

      const adminPayload = {
        id: newId,
        user: user._id,
        name: customerData.name,
        email: customerData.email,
        phone: customerData.phone,
        image: customerData.image,
        address: customerData.address,
      };

      await Admin.create([adminPayload], { session });
      await Customer.deleteOne({ user: user._id }).session(session);
    } 
    else if (oldRole === 'admin' && newRole === 'customer') {
      newId = await generateCustomerId(); 

      const adminData = await Admin.findOne({ user: user._id }).session(session);
      if (!adminData) throw new AppError(StatusCodes.NOT_FOUND, "Admin profile not found!");

      const customerPayload = {
        id: newId,
        user: user._id,
        name: adminData.name,
        email: adminData.email,
        phone: adminData.phone,
        image: adminData.image,
        address: adminData.address,
      };

      await Customer.create([customerPayload], { session });
      await Admin.deleteOne({ user: user._id }).session(session);
    }

    // ৩. মেইন ইউজার আপডেট
    const updatedUser = await User.findOneAndUpdate(
      { email },
      { role: newRole, id: newId },
      { session, new: true, runValidators: true }
    );

    await session.commitTransaction();
    return updatedUser;

  } catch (err: unknown) { 
    await session.abortTransaction();
    
    // এখন catch ব্লকে newId পাওয়া যাবে
    if (err instanceof AppError) {
      throw err;
    } else if (err instanceof Error) {
      // ডুপ্লিকেট কি এরর চেক
      const errorWithCode = err as { code?: number };
      if (errorWithCode.code === 11000) {
        throw new AppError(StatusCodes.BAD_REQUEST, `Duplicate ID detected: ${newId}`);
      }
      throw new AppError(StatusCodes.BAD_REQUEST, err.message);
    } else {
      throw new AppError(StatusCodes.INTERNAL_SERVER_ERROR, "An unknown error occurred");
    }
  } finally {
    await session.endSession();
  }
};

export const UserServices = {
  createCustomerIntoDB,
  createAdminIntoDB,
  getSingleUserFromDB,
  updateUserInDB,
  getAllUsersFromDB,
  deleteUserByEmailFromDB,
  changeUserRoleInDB
};
