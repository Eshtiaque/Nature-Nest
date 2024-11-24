import React from 'react';
import { useForm } from 'react-hook-form';
import { RiDraftLine } from "react-icons/ri";
import { IoCheckmarkDoneOutline } from "react-icons/io5";
import { FaPlus } from "react-icons/fa";
import ImageUpload from './ImageUpload';
import managePhoto from "/Assets/dashboard/managePhoto.png"






const ManageProduct = () => {
    const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm();

    const quantity = watch("quantity", 0);

    const onSubmit = (data) => {
        console.log("New Product Added:", data);
        reset();
    };





    return (
        <div className="flex flex-col gap-2 md:flex-row justify-center items-start    space-x-0 md:space-x-8">

            {/* Left Side: Form Section */}
            <div className="w-full md:w-3/5 lg:w-1/2 p-8 rounded-lg ">
                <h2 className="text-3xl font-black uppercase  mb-6">Add New Product</h2>


                <form onSubmit={handleSubmit(onSubmit)} className="">
                    {/* General Information Section */}
                    <div className="  rounded-lg">
                        <h3 className="text-lg font-semibold  mb-4">General Information</h3>
                        <div>
                            <input
                                {...register("name", { required: "Product name is required" })}
                                type="text"
                                placeholder="Product Name"
                                className="input input-bordered w-full mb-4"
                            />

                            <textarea
                                {...register("description")}
                                placeholder="Product Description"
                                className="textarea textarea-bordered w-full h-32 mb-4"
                            ></textarea>

                            <div className="grid grid-cols-2 gap-4">
                                {/* Size Selection */}
                                <div>
                                    <label className="block font-semibold text-lg">Size</label>
                                    <div className="flex gap-2 mt-2">
                                        {['Small', 'Medium', 'Large'].map(size => (
                                            <label key={size} className="flex items-center">
                                                <input type="checkbox" {...register("size")} value={size} className="hidden" />
                                                <span className="p-2 border rounded-lg cursor-pointer">{size}</span>
                                            </label>
                                        ))}
                                    </div>
                                    <label className="block mt-8 mb-4 font-semibold text-lg">Product Code</label>
                                    <input
                                        {...register("productCode", { required: "Product code is required" })}
                                        type="text"
                                        placeholder="Product Code"
                                        className="input input-bordered w-3/4 mb-4"
                                    />

                                </div>
                                {/* Gender Selection */}
                                <div className="">
                                    <label className="block font-semibold mb-2 text-lg">Quantity</label>
                                    <p className="text-sm  mb-4">Slide to select quantity (0-100)</p>

                                    {/* Quantity Slider */}
                                    <input
                                        type="range"
                                        {...register("quantity", { min: 0, max: 100 })}
                                        onChange={(e) => setValue("quantity", parseInt(e.target.value) || 0)}
                                        className="range range-success w-full"
                                        min="0"
                                        max="100"
                                        step="1"
                                    />

                                    {/* Progress Bar */}
                                    <progress
                                        className="progress progress-success w-full mt-3"
                                        value={quantity}
                                        max="100"
                                    ></progress>
                                    <p className="text-sm text-gray-600 mt-1 text-center">Selected Quantity: <span className="font-medium">{quantity}</span></p>
                                </div>

                            </div>
                        </div>

                    </div>

                    {/* Pricing and Stock Section */}
                    <div className="p-2  rounded-lg">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block  font-semibold mb-4 text-lg">Base Price</label>

                                <input
                                    {...register("price", { required: "Price is required" })}
                                    type="number"
                                    placeholder="Base Price"
                                    className="input input-bordered w-full"
                                />
                                {errors.price && <span className="text-red-500 text-sm">{errors.price.message}</span>}
                            </div>
                            <div>
                                <label className="block  font-semibold mb-4 text-lg">Original Price</label>
                                <input
                                    {...register("originalPrice")}
                                    type="number"
                                    placeholder="Original Price"
                                    className="input input-bordered w-full"
                                />
                            </div>
                            {/* <div>
                                <input
                                    {...register("stock", { required: "Stock quantity is required", valueAsNumber: true })}
                                    type="number"
                                    placeholder="Stock"
                                    className="input input-bordered w-full"
                                />
                                {errors.stock && <span className="text-red-500 text-sm">{errors.stock.message}</span>}
                            </div> */}
                            {/* <div>
                                <input
                                    {...register("discount")}
                                    type="number"
                                    placeholder="Discount (%)"
                                    className="input input-bordered w-full"
                                />
                            </div> */}
                            {/* <div>
                                <select {...register("discountType")} className="select select-bordered w-full">
                                    <option value="None">None</option>
                                    <option value="Holiday Sale">Holiday Sale</option>
                                    <option value="Seasonal Discount">Seasonal Discount</option>
                                </select>
                            </div> */}
                        </div>
                    </div>

                    {/* Level and Status Section */}
                    <div className="pt-4  rounded-lg">
                        {/* <h3 className="text-xl font-semibold  mb-4">Level & Status</h3> */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block  font-semibold mb-4 text-lg">Level</label>
                                <input
                                    {...register("level", { required: "Product level is required" })}
                                    type="text"
                                    placeholder="Level"
                                    className="input input-bordered w-full"
                                />
                            </div>
                            <div>
                                <label className="block  font-semibold mb-4 text-lg">Status</label>

                                <select
                                    {...register("status", { required: "Product status is required" })}
                                    className="select select-bordered w-full"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                    <option value="Out of Stock">Out of Stock</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            {/* Right Side: Upload Image and Category Section */}
            <div className="w-full md:w-2/5 lg:w-1/2 mt-12  p- rounded-lg  space-y-6 flex flex-col">

                <div className='flex justify-end gap-2 '>

                    <button className='btn  text-md font-semibold rounded-lg hover:scale-105 transform transition'> <RiDraftLine className='text-lg' />
                        Draft</button>

                    <button className='btn  bg-gradient-to-r from-green-400 to-green-600 text-white rounded-lg hover:scale-105 transform transition font-black'><IoCheckmarkDoneOutline className='text-xl' />
                        Add Products</button>
                </div>
                {/* Upload Multiple Images */}
                <div className="  rounded-lg">
                    <h3 className=" font-semibold  text-lg">Upload Images</h3>
                    {/* <div className="flex flex-col items-center">
                        <div className="w-full h-40 border rounded-lg flex items-center justify-center mb-4">
                            <span className="text-gray-500">Image Preview</span>
                        </div>
                        <input
                            {...register("images", { required: "At least one image URL is required" })}
                            type="file"
                            accept="image/*"
                            className=" w-full mb-4
                            file-input file-input-bordered file-input-success "
                            multiple
                        />
                        {errors.images && <span className="text-red-500 text-sm">{errors.images.message}</span>}
                    </div> */}
                    <ImageUpload register={register} errors={errors} />
                </div>




                {/* category and subcategory */}
                <div className=" grid grid-cols-2  rounded-lg">

                    <div className="lg:pt-24 gap-4">
                        <div>
                            <label className="block  font-semibold mb-4 text-lg">Category</label>
                            <input
                                {...register("category", { required: "Product category is required" })}
                                type="text"
                                placeholder="Product Category"
                                className="input input-bordered w-3/4 mb-8"
                            />
                        </div>
                        <div>
                            <label className="block  font-semibold mb-4 text-lg">Subcategory</label>
                            <input
                                {...register("subcategory")}
                                type="text"
                                placeholder="Product Subcategory"
                                className="input input-bordered w-3/4"
                            />
                        </div>
                    </div>
                    <div>
                        <img className='w-96 absolute bottom-0' src={managePhoto} alt="" />
                    </div>
                </div>
               
                {/* <button className="btn  bg-gradient-to-r from-green-300 to-green-600 text-white rounded-lg hover:scale-105 transform transition  w-full   text-md font-semibold "><FaPlus />
                    Add Category</button> */}

            </div>
        </div >
    );
};

export default ManageProduct;
