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
  //const session = await mongoose.startSession();

  // try {
  //     session.startTransaction();

  //     userData.id = await generatedAdminId();
  //     console.log("Generated Admin ID:", userData.id);

  //     const newUser = await User.create([userData], { session });
  //     console.log("New User created:", newUser);

  //     if (!newUser.length) {
  //         throw new AppError(StatusCodes.BAD_REQUEST, "Failed to create new user");
  //     }

  //     payload.id = newUser[0].id; // Safely assign ID to payload
  //     payload.user = newUser[0]._id;

  //     console.log("Payload for Admin creation:", payload);

  //     const newAdmin = await Admin.create([payload], { session });
  //     console.log("New Admin created:", newAdmin);

  //     if (!newAdmin.length) {
  //         throw new AppError(StatusCodes.BAD_REQUEST, "Failed to create admin");
  //     }

  //     await session.commitTransaction();
  //     await session.endSession();
  //     return newAdmin;

  // } catch (err) {
  //     console.error("Error during admin creation:", err);
  //     await session.abortTransaction();
  //     if (err instanceof AppError) throw err;
  //     throw new AppError(StatusCodes.INTERNAL_SERVER_ERROR, "Failed to create admin");
  // } 



export const UserServices = {
  createCustomerIntoDB,
  createAdminIntoDB,
  getSingleUserFromDB,
  updateUserInDB
};
