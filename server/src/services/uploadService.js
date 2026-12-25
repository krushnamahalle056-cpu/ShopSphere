import { getCloudinary } from "../config/cloudinary.js";

export const uploadImage = (buffer, folder = "shopsphere/products") => {
  const cloudinary = getCloudinary();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
};

export const deleteImage = async (publicId) => {
  const cloudinary = getCloudinary();
  await cloudinary.uploader.destroy(publicId);
};
