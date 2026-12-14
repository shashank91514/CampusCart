
const cloudinary = require("../config/cloudinary");

// Upload a single image to Cloudinary
const uploadImage = (fileBuffer) => {

    return new Promise((resolve, reject) => {

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "campuscart/products",
                resource_type: "image"
            },
            (error, result) => {

                if (error) {
                    return reject(error);
                }

                resolve({
                    url: result.secure_url,
                    publicId: result.public_id
                });
            }
        );

        uploadStream.end(fileBuffer);
    });
};


// Upload multiple images
const uploadMultipleImages = async (files) => {

    if (!files || files.length === 0) {
        return [];
    }

    const uploadedImages = [];

    try {
        for (const file of files) {
            const image = await uploadImage(file.buffer);
            uploadedImages.push(image);
        }

        return uploadedImages;

    } catch (error) {

        // Delete successfully uploaded images if another upload fails
        await deleteMultipleImages(
            uploadedImages.map(image => image.publicId)
        );

        throw error;
    }
};


// Delete a single image from Cloudinary
const deleteImage = async (publicId) => {

    if (!publicId) {
        return;
    }

    return cloudinary.uploader.destroy(publicId);
};


// Delete multiple images from Cloudinary
const deleteMultipleImages = async (publicIds) => {

    if (!publicIds || publicIds.length === 0) {
        return;
    }

    const results = await Promise.allSettled(
        publicIds.map(publicId => deleteImage(publicId))
    );

    return results;
};


// Export functions
module.exports = {
    uploadImage,
    uploadMultipleImages,
    deleteImage,
    deleteMultipleImages
};
