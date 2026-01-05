import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";
import { UserServices } from "./user.service";
//import { User } from "./user.model";

const getSingleUser = catchAsync(async (req, res) => {
  const { email } = req.params;

  const result = await UserServices.getSingleUserFromDB(email);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'User profile retrieved successfully',
    data: result,
  });
});

const createCustomer  = catchAsync(async (req, res) => {
  console.log("Request Body received in Controller:", req.body);
    const {password, customer: customerData } = req.body;
    const result = await UserServices.createCustomerIntoDB(password, customerData);
   
    sendResponse(res, {
      statusCode:StatusCodes.OK,
      success:true,
      message :'User is created successfully',
      data:result
    });  
});


const CreateAdmin = catchAsync(async(req, res)=>{
    const {password, admin:adminData}= req.body;

    const result = await UserServices.createAdminIntoDB(password,adminData);
    //console.log(result);

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: 'Admin is created successfully',
      data: result,
    });

  })

// user.controller.ts
const updateUser = catchAsync(async (req, res) => {
  const { email } = req.params;
  const payload = req.body;


  // টার্মিনালে চেক করার জন্য ডিবাগ লগ
  console.log("Request received to update email:", email);
  console.log("Update Payload:", payload);
  
  const result = await UserServices.updateUserInDB(email, payload);

  if (!result) {
      return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'User not found in database to update!',
          data: null
      });
  }

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'User profile updated successfully',
    data: result,
  });
});

const getAllUsers = catchAsync(async (req, res) => {
  const result = await UserServices.getAllUsersFromDB();

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Users fetched successfully',
    data: result, // ফ্রন্টএন্ড এই 'data' থেকেই লিস্টটি পাবে
  });
});


const deleteUser = catchAsync(async (req, res) => {
  const { email } = req.params;

  // সার্ভিস থেকে ডিলিট ফাংশন কল করা
  const result = await UserServices.deleteUserByEmailFromDB(email);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'User and associated records deleted successfully',
    data: result,
  });
});

const changeUserRole = catchAsync(async (req, res) => {
  const { email } = req.params;
  const { role } = req.body;

  const result = await UserServices.changeUserRoleInDB(email, role);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'User role and ID updated successfully',
    data: result,
  });
});

  export const userControllers ={
    createCustomer,
    CreateAdmin,
    getSingleUser,
    updateUser,
    getAllUsers,
    deleteUser,
    changeUserRole
  }
  