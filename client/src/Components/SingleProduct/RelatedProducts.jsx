import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const RelatedProducts = ({ category }) => {
    const [relatedProducts, setRelatedProducts] = useState([]);

    useEffect(() => {
        // Fetch related products based on the category prop
        const fetchRelatedProducts = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/v1/products?category=${category}`);
                const data = await response.json();
                setRelatedProducts(data.data); // Assuming the response contains the related products array
            } catch (error) {
                console.error('Error fetching related products:', error);
            }
        };

        if (category) {
            fetchRelatedProducts();
        }
    }, [category]);

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 border-b border-slate-300">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-black">Related Products</h2>
                {/* <Link to="/attar" className="text-black font-black  hover:underline">See all</Link> */}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 md:grid-cols-3 gap-6">
                {relatedProducts.length > 0 ? (
                    relatedProducts.slice(0, 5).map((product) => (
                        <div key={product.id} className="card rounded-t-3xl bg-base-100 shadow-xl relative">
                            {/* Label Tag */}
                            {product.label && (
                                <div className="badge badge-success text-white absolute top-2 left-2">
                                    {product.label}
                                </div>
                            )}

                            {/* Product Image */}
                            <Link to={`/product/${product.id}`}>
                                <figure className="h-48">
                                    <img
                                        src={product.images}
                                        alt={product.name}
                                        className="w-full object-cover h-full rounded-t-3xl"
                                    />
                                </figure>
                            </Link>

                            {/* Product Info */}
                            <div className="card-body p-4">
                                <h3 className="text-lg font-bold text-gray-800">
                                    {product.name.length > 27 ? `${product.name.slice(0, 27)}...` : product.name}
                                </h3>

                                {/* Price Section */}
                                <div className="flex items-center space-x-2 ">

                                    <span className="text-xl  text-gray-900 ">Price : {product.price}</span>




                                    <span className="line-through text-sm text-slate-500">{product.discountPrice}</span>

                                    

                                </div>

                                <p className=" text-md text-slate-500">
                                        Quantity : {product.quantity}</p>

                                {/* Buy Now Button */}
                                <div className="card-actions justify-end">
                                    <Link
                                        to="/order"
                                        className="btn btn-sm bg-green-700 text-white w-full rounded-lg font-semibold hover:bg-white hover:text-green-600 hover:border-green-600 hover:border transition"
                                    >
                                        Buy Now
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div>No related products found.</div>
                )}
            </div>
        </div>
    );
};

export default RelatedProducts;
