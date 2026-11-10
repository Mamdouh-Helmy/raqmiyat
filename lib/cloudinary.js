import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const PRODUCT_FOLDER = "security-products";

export async function destroyImages(publicIds = []) {
  await Promise.allSettled(
    publicIds.map((id) => cloudinary.uploader.destroy(id))
  );
}

export default cloudinary;