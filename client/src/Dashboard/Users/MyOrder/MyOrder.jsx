import React from 'react';

const MyOrder = () => {
  // Sample order data
  const orderDetails = {
    id: '#ORD12345',
    date: '15 November 2024',
    status: 'Shipped', // Current status
    items: [
      {
        id: 1,
        name: 'Mango Tree',
        price: 1500,
        quantity: 1,
        imageUrl: 'https://backyardcitrustrees.com/cdn/shop/files/Mango-Classic_a3c9aa09-4dc5-4b73-975f-c80607bef74f_669x669.jpg?v=1702661686',
        category: 'Fruit Tree'
      },
      {
        id: 2,
        name: 'Apple Tree',
        price: 1200,
        quantity: 1,
        imageUrl: 'https://onlineorchards.com/cdn/shop/products/granny1_edae09f8-feac-4066-b741-707586f2f3d2_345x@2x.jpg?v=1673300565',
        url: '/fruit/green-apples',
        category: 'Fruit Tree'
      },
      {
        id: 3,
        name: 'Fresh Oranges',
        price: 1000,
        quantity: 1,
        imageUrl: 'https://cdn1.bloomingdesert.com/wp-content/uploads/2016/11/orange-tree-plant-care.jpg',
        url: '/fruit/fresh-oranges',
        category: 'Fruit Tree'
      },
    ],
    total: 2090,
  };

  const orderStatuses = ['Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

  return (
    <div className="container  p-4">
      {/* Title */}
      <h3 className="text-3xl font-black  mb-6 uppercase">Order Summary</h3>

     <div className='grid grid-cols-4 gap-4'>
         {/* Order Card */}
      <div className="bg-gradient-to-r from-green-50 via-green-200 to-green-50 col-span-1  p-6 rounded-lg shadow-lg mb-8">
        <div className="card">
          <div className='card-body'>
            <h4 className="text-lg card-title font-bold text-gray-700">Order ID: {orderDetails.id}</h4>
            <p className="text-gray-600">Placed on: {orderDetails.date}</p>
          </div>
          <div className='card-actions justify-end'>
          <p className={`font-bold px-4 py-2  rounded-full ${
              orderDetails.status === 'Delivered'
                ? 'bg-green-100 text-green-600'
                : 'bg-yellow-100 text-yellow-600'
            }`}>
            {orderDetails.status}
          </p>
          </div>
        </div>
      </div>

      {/* Progress Tracker */}
      <div className="bg-white p-6  col-span-3  rounded-lg shadow-lg mb-8">
        <h4 className="text-lg font-semibold text-gray-700 mb-4">Track Your Order</h4>
        <div className="relative flex items-center justify-between mb-6">
          {orderStatuses.map((status, index) => (
            <div key={index} className="flex flex-col items-center">
              {/* Step */}
              <div
                className={`w-10 h-10  rounded-full flex items-center justify-center text-white ${
                  orderStatuses.indexOf(orderDetails.status) >= index
                    ? 'bg-green-500'
                    : 'bg-gray-300'
                }`}
              >
                {index + 1}
              </div>
              {/* Step Label */}
              <p
                className={`text-sm mt-2 ${
                  orderStatuses.indexOf(orderDetails.status) >= index
                    ? 'text-green-600 font-semibold'
                    : 'text-gray-500'
                }`}
              >
                {status}
              </p>
            </div>
          ))}
        </div>
        {/* Progress Bar */}
        <div className="relative  w-full h-2 bg-gray-300 rounded-full">
          <div
            className="absolute top-0 left-0 h-full bg-green-500 rounded-full"
            style={{
              width: `${
                ((orderStatuses.indexOf(orderDetails.status) + 1) / orderStatuses.length) * 100
              }%`,
            }}
          ></div>
        </div>
      </div>
     </div>

      {/* Order Items */}
      <div className="bg-white p-6  rounded-lg shadow-lg">
        <h4 className="text-lg font-semibold text-gray-700 mb-4">Your Items</h4>
        {orderDetails.items.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-4 border-b last:border-none"
          >
            {/* Product Image */}
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-16 h-16 object-cover rounded-md shadow-md"
            />
            {/* Product Info */}
            <div className="flex-1 ml-4">
              <h5 className="font-bold text-gray-700">{item.name}</h5>
              <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
            </div>
            {/* Price */}
            <p className="text-lg font-bold text-black">Tk {item.price * item.quantity}</p>
          </div>
        ))}
        {/* Total */}
        <div className="flex justify-end items-center mt-6">
          <h5 className="text-xl font-bold text-gray-800">
            Total: <span className="text-black">Tk {orderDetails.total}</span>
          </h5>
        </div>
      </div>
    </div>
  );
};

export default MyOrder;
