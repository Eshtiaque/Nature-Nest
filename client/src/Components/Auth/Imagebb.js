const uploadImageToImageBB = async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
  
    try {
      const response = await fetch('https://api.imgbb.com/1/upload?key=d23f6d59c28d5f1eb526e5d2f6dc56da', {
        method: 'POST',
        body: formData,
      });
  
      const result = await response.json();
  
      if (!result.success) {
        throw new Error('Image upload failed');
      }
  
      // Return the URL of the uploaded image
      return result.data.url;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };
  