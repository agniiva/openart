import { v2 as cloudinary } from 'cloudinary';
import axios from 'axios';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export interface UploadResult {
  success: boolean;
  url?: string;
  publicId?: string;
  error?: string;
}

/**
 * Upload an image buffer to Cloudinary
 */
export async function uploadToCloudinary(
  fileBuffer: Buffer,
  folder: string = 'designer-agent'
): Promise<UploadResult> {
  try {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve({
              success: true,
              url: result?.secure_url,
              publicId: result?.public_id,
            });
          }
        }
      );

      uploadStream.end(fileBuffer);
    });
  } catch (error: any) {
    console.error('Cloudinary upload error:', error);
    return {
      success: false,
      error: error.message || 'Failed to upload to Cloudinary',
    };
  }
}

/**
 * Upload an image from a URL to Cloudinary
 */
export async function uploadUrlToCloudinary(
  imageUrl: string,
  folder: string = 'designer-agent/generated'
): Promise<UploadResult> {
  try {
    // Download the image first
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
    });

    const buffer = Buffer.from(response.data);

    // Upload to Cloudinary
    return await uploadToCloudinary(buffer, folder);
  } catch (error: any) {
    console.error('Error uploading URL to Cloudinary:', error);
    return {
      success: false,
      error: error.message || 'Failed to upload URL to Cloudinary',
    };
  }
}

/**
 * Delete an image from Cloudinary by public ID
 */
export async function deleteFromCloudinary(
  publicId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await cloudinary.uploader.destroy(publicId);
    return { success: true };
  } catch (error: any) {
    console.error('Cloudinary delete error:', error);
    return {
      success: false,
      error: error.message || 'Failed to delete from Cloudinary',
    };
  }
}

export default cloudinary;
