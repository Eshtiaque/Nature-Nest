import React, { useState } from 'react';
import HomeCard from '../Home/HomeCard/HomeCard';
import ProductReview from './PostReview';
import CustomerReviews from './CustomerReview';

const ProductDescription = ({ product }) => {

  if (!product) {
    return <div>Loading...</div>;
  }


  const [activeTab, setActiveTab] = useState('description'); // Handle tab switch

  return (
    <div className="max-w-7xl mx-auto py-8 lg:mt-52 p-2 lg:p-0 md:p-8">
      {/* Tabs */}
      <div className="flex space-x-6 border-b border-gray-300 mb-4">
        <button
          onClick={() => setActiveTab('description')}
          className={`py-2 px-4 ${activeTab === 'description'
            ? 'border-b-2 border-green-600 font-semibold'
            : 'text-gray-600'
            }`}
        >
          Description
        </button>
        <button
          onClick={() => setActiveTab('guideline')}
          className={`py-2 px-4 ${activeTab === 'guideline'
            ? 'border-b-2 border-green-600 font-semibold'
            : 'text-gray-600'
            }`}
        >
          Product Review
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'description' && (
         <div className="product-description">
         <h4 className="text-lg font-semibold mb-2 p-2">{product.name}</h4>
         <h1></h1>
         
        

        

         {/* Care Instructions */}
         <div>
             <h4 className="text-lg font-semibold mb-2 p-2">Description :</h4>
             <h1>{product.description}</h1>
         </div>

         {/* Optionally, you could include reviews or other sections here */}
         {/* Add review-related components here */}
     </div>
      )}

      {/* Guideline Tab Content */}
      {activeTab === 'guideline' && (
        <div className=''>
          {/* <h4 className=" text-lg font-semibold mb-2">Guidelines Coming Soon...</h4> */}
          {/* <HomeCard/> */}
          <ProductReview />
        </div>
      )}
      <hr className='border mb-12' />

    </div>
  );
};

export default ProductDescription;
