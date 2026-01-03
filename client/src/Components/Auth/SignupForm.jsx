import React, { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import FirstImage from '../Utilities/ImageColumn/FirstImage';
import { image1, image2 } from '../Utilities/ImageColumn/Image';
import { AuthContext } from '../../providers/AuthProvider';
import useAuth from '../../hooks/useAuth';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

// Function to handle image upload to ImageBB
const uploadImageToImageBB = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);

  try {
    const response = await fetch('https://api.imgbb.com/1/upload?key=d23f6d59c28d5f1eb526e5d2f6dc56da', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    if (!result.success) throw new Error('Image upload failed');

    return result.data.url; // Return the uploaded image URL
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};

const SignupForm = ({ onSwitchToLogin, onClose }) => {
  const { createUser, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true); // Set loading state
    try {
      // Step 1: Upload the image first, if present
      let imageUrl = '';
      if (data.image && data.image[0]) {
        imageUrl = await uploadImageToImageBB(data.image[0]); // Upload image and get URL
      }

      // Step 2: Create user using createUser function
      const result = await createUser(data.email, data.password, data.name, imageUrl);
      const loggedUser = result.user; // Assuming result contains user data
      console.log('Sign-Up Successful:', loggedUser);
      onClose();

      // Step 3: Update user profile with the uploaded image URL
      await updateUserProfile(data.name, imageUrl);

      // Step 4: Create customer data object
      const customerData = {
        password: data.password,
        customer: {
          name: data.name,
          phone: data.phone,
          address: {
           street: data.street || "Not Provided", // ফিল্ড কমেন্ট করা থাকলে ডিফল্ট ভ্যালু
          city: data.city || "Not Provided",
          state: data.state || "Not Provided",
          zip: data.zip || "0000",
          },
          email: data.email,
          image: imageUrl, // Use the uploaded image URL here
          isDeleted: false,
        },
      };

      // Step 5: Send the customer data to the backend
      const response = await fetch('https://nature-nest-backend.onrender.com/api/v1/users/create-customer', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify(customerData),
      });

      const responseData = await response.json();
      if (responseData.insertedId) {
        // Step 6: Show success message and redirect
        toast.success('Sign-up successful!');
        navigate('/'); // Redirect to the home page
      } else {
        // throw new Error('Failed to save user to backend');
        toast.success('Sign-up successful!');
      }
    } catch (error) {
      console.error('Sign-Up Failed:', error.message);
      toast.error('Sign-Up Failed: ' + error.message);
    } finally {
      setLoading(false); // Reset loading state
    }
  };

  return (
    <div className="flex flex-col ">
      <FirstImage
        imageUrl={image1}
        customClass="absolute opacity-90 bottom-0 left-0 lg:w-[250px] md:w-[250px] w-[200px] lg:h-[400px] md:h-[400px] h-[400px]"
      />
      <FirstImage
        imageUrl={image2}
        customClass="absolute opacity-90 top-0 right-0 lg:w-[200px] md:w-[200px] w-[200px] lg:h-[200px] md:h-[200px] h-[200px]"
      />
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 z-0">
        <div className="w-full max-w-md p-6 sm:p-8 rounded-md shadow-lg z-10 bg-white/30 backdrop-blur-sm border border-white/70">
          <h2 className="text-center text-black text-2xl font-black mb-2">Create Your Account</h2>
          <p className="text-center text-gray-600 mb-4 sm:mb-6">Sign up with your details</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Form Fields (Name, Email, etc.) */}
            {/* Name Field */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                {...register('name', { required: 'Name is required' })}
                placeholder="Enter your full name"
                className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 border-green-300 focus:ring-green-500"
              />
              {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                id="email"
                {...register('email', { required: 'Email is required' })}
                placeholder="Enter your email"
                className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 border-green-300"
              />
              {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
            </div>

            {/* Image Upload Field */}
            <div>
              <label htmlFor="image" className="block text-sm font-medium text-gray-700">
                Profile Image
              </label>
              <input
                type="file"
                id="image"
                {...register('image', { required: 'Profile image is required' })}
                className="mt-1 block w-full text-sm text-gray-900 bg-gray-50 rounded-md border border-gray-300 cursor-pointer focus:outline-none file-input file-input-bordered max-w-xs file-input-sm"
              />
              {errors.image && <p className="text-red-500 text-sm">{errors.image.message}</p>}
            </div>

            {/* Phone Field */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <input
                type="text"
                id="phone"
                {...register('phone', { required: 'Phone number is required' })}
                placeholder="Enter your phone number"
                className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 border-green-300"
              />
              {errors.phone && <p className="text-red-500 text-sm">{errors.phone.message}</p>}
            </div>

            {/* Address Fields */}
            {/* <div className="space-y-2">
              <div>
                <label htmlFor="street" className="block text-sm font-medium text-gray-700">
                  Street Address
                </label>
                <input
                  type="text"
                  id="street"
                  {...register('street', { required: 'Street address is required' })}
                  placeholder="Enter your street address"
                  className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 border-green-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                    City
                  </label>
                  <input
                    type="text"
                    id="city"
                    {...register('city', { required: 'City is required' })}
                    placeholder="Enter your city"
                    className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 border-green-300"
                  />
                </div>

                <div>
                  <label htmlFor="state" className="block text-sm font-medium text-gray-700">
                    State
                  </label>
                  <input
                    type="text"
                    id="state"
                    {...register('state', { required: 'State is required' })}
                    placeholder="Enter your state"
                    className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 border-green-300"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="zip" className="block text-sm font-medium text-gray-700">
                  ZIP Code
                </label>
                <input
                  type="text"
                  id="zip"
                  {...register('zip', { required: 'ZIP code is required' })}
                  placeholder="Enter your ZIP code"
                  className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 border-green-300"
                />
              </div>
            </div>  */}

            {/* Password Fields */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                id="password"
                {...register('password', { required: 'Password is required' })}
                placeholder="Password"
                className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 border-green-300"
              />
              {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                {...register('confirmPassword', {
                  required: 'Confirm password is required',
                  validate: (value) =>
                    value === document.getElementById('password').value ||
                    'Passwords do not match',
                })}
                placeholder="Confirm Password"
                className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 border-green-300"
              />
              {errors.confirmPassword && (
                <p className="text-red-500 text-sm">{errors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              className={`w-full ${loading ? 'bg-gray-400' : 'bg-green-700'} text-white font-black py-2 rounded-md`}
              disabled={loading}
            >
              {loading ? 'Signing Up...' : 'Sign Up'}
            </button>
          </form>

          {/* Sign In Link */}
          <p className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <button
              type="button"
              className="text-green-700 font-black underline"
              onClick={onSwitchToLogin}
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupForm;
