import express from 'express';
import { userControllers } from './user.controller';
//import ValidationArmy from '../../middlewares/validateRequest';

const router = express.Router()

router.get(
  '/', 
  userControllers.getAllUsers 
);

router.post('/create-customer',
    // auth(USER_ROLE.admin),
    //  ValidationArmy(userValidationSchema),
    userControllers.createCustomer);


router.post('/create-admin',
    //ValidationArmy(createAdminValidationSchema),
    userControllers.CreateAdmin)

router.get('/:email', userControllers.getSingleUser);

router.patch('/:email', userControllers.updateUser);

router.delete('/:email', userControllers.deleteUser);

router.patch(
  '/change-role/:email', 
  userControllers.changeUserRole
);


export const UserRoutes = router;
