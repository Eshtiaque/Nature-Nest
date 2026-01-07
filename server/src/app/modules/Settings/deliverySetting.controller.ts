import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { DeliverySettingServices } from './deliverySetting.service';

const getDeliverySetting = catchAsync(async (req, res) => {
  const result = await DeliverySettingServices.getDeliverySettingFromDB();

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Delivery settings retrieved successfully',
    data: result,
  });
});

const updateDeliverySetting = catchAsync(async (req, res) => {
  const result = await DeliverySettingServices.updateDeliverySettingIntoDB(req.body);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Delivery settings updated successfully',
    data: result,
  });
});

export const DeliverySettingControllers = {
  getDeliverySetting,
  updateDeliverySetting,
};