/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose, { Connection } from 'mongoose';
import config from './app/config';
import app from './app';
import { Product } from './app/modules/Product/Product.model';
import { OrderModel } from './app/modules/orders/order.model';
import { MyCart } from './app/modules/Cart/cart.model';
import { Admin } from './app/modules/Admin/Admin.model';
import { Review } from './app/modules/Review/Review.model';
import { Customer } from './app/modules/Ucustomer/ucustomer.model';
import { User } from './app/modules/User/user.model';

async function main() {
  try {
    console.log('Connecting to MongoDB...');

    if (config.database_url) {
      await mongoose.connect(config.database_url, { serverSelectionTimeoutMS: 10000 });
      console.log('Primary database connected successfully!');
    } else {
      throw new Error('Primary database URL is undefined!');
    }

    let secondaryConnection: Connection;
    if (config.second_database_url) {
      secondaryConnection = await mongoose.createConnection(config.second_database_url, { serverSelectionTimeoutMS: 10000 });
      console.log('Secondary database connected successfully!');
    } else {
      throw new Error('Secondary database URL is undefined!');
    }

    // Define secondary models for all required collections
    const SecondaryProduct = secondaryConnection.model('Product', Product.schema);
    const SecondaryOrderModel = secondaryConnection.model('Order', OrderModel.schema);
    const SecondaryCart = secondaryConnection.model('MyCart', MyCart.schema);
    const SecondaryAdmin = secondaryConnection.model('Admin', Admin.schema);
    const SecondaryReview = secondaryConnection.model('Review', Review.schema);
    const SecondaryCustomer = secondaryConnection.model('Customer', Customer.schema);
    const SecondaryUser = secondaryConnection.model('User', User.schema);

    // Function to replicate a document with upsert
    const replicateDocument = async (doc: any, SecondaryModel: any) => {
      await SecondaryModel.updateOne(
        { _id: doc._id },
        { $set: doc.toObject() },
        { upsert: true }
      );
    };

    // Listen for changes in the primary database
    const watchChanges = async (PrimaryModel: any, SecondaryModel: any, modelName: string) => {
      try {
        console.log(`Watching changes in ${modelName} collection...`);

        // Create a change stream to watch for inserts, updates, and deletes
        const changeStream = PrimaryModel.watch();

        changeStream.on('change', async (change: any) => {
          console.log(`${modelName} change detected:`, change);

          // Replicate the change to the secondary database
          if (change.operationType === 'insert' || change.operationType === 'update') {
            const doc = await PrimaryModel.findById(change.documentKey._id);
            await replicateDocument(doc, SecondaryModel);
            console.log(`${modelName} data successfully replicated to secondary database.`);
          } else if (change.operationType === 'delete') {
            // If a document is deleted, remove it from the secondary database
            await SecondaryModel.deleteOne({ _id: change.documentKey._id });
            console.log(`${modelName} data successfully deleted from secondary database.`);
          }
        });

      } catch (err) {
        console.error(`Failed to watch changes in ${modelName} collection:`, err);
      }
    };

    // Start watching changes for each model
    await watchChanges(Product, SecondaryProduct, 'Product');
    await watchChanges(OrderModel, SecondaryOrderModel, 'Order');
    await watchChanges(MyCart, SecondaryCart, 'MyCart');
    await watchChanges(Admin, SecondaryAdmin, 'Admin');
    await watchChanges(Review, SecondaryReview, 'Review');
    await watchChanges(Customer, SecondaryCustomer, 'Customer');
    await watchChanges(User, SecondaryUser, 'User');

    app.listen(config.port, () => {
      console.log(`App is listening on port ${config.port}`);
    });

  } catch (err) {
    console.error('Failed to start the application:', err);
  }
}

main();
