import Replicate from 'replicate';
import { uploadToCloudinary, uploadUrlToCloudinary } from './cloudinary';

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN!,
});

export interface GenerateImageOptions {
  prompt: string;
  imageInputUrls: string[];
  outputFormat?: 'jpg' | 'png' | 'webp';
}

export interface GenerateImageResult {
  success: boolean;
  imageUrl?: string;
  cloudinaryUrl?: string;
  publicId?: string;
  error?: string;
  logs?: string;
  metrics?: {
    predict_time: number;
    total_time: number;
  };
}

export async function generateImage(
  options: GenerateImageOptions
): Promise<GenerateImageResult> {
  try {
    const { prompt, imageInputUrls, outputFormat = 'jpg' } = options;

    console.log('Generating image with Nano Banana...');
    console.log('Prompt:', prompt);
    console.log('Reference images:', imageInputUrls.length);

    // Call the Nano Banana API via Replicate
    const output = await replicate.run(
      'google/nano-banana:1b7b945e8f7edf7a034eba6cb2c20f2ab5dc7d090eea1c616e96da947be76aee' as any,
      {
        input: {
          prompt: prompt,
          image_input: imageInputUrls,
          output_format: outputFormat,
        },
      }
    );

    console.log('Replicate output type:', typeof output);

    // Handle ReadableStream output - Nano Banana returns raw image data
    if (output && typeof output === 'object' && 'getReader' in output) {
      console.log('Handling ReadableStream output - reading binary image data');
      const chunks: Uint8Array[] = [];
      const reader = (output as ReadableStream).getReader();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value instanceof Uint8Array) {
            chunks.push(value);
          }
        }
      } finally {
        reader.releaseLock();
      }

      if (chunks.length === 0) {
        return {
          success: false,
          error: 'No image data received from Nano Banana API',
        };
      }

      // Concatenate all chunks into a single buffer
      const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
      const imageBuffer = new Uint8Array(totalLength);
      let offset = 0;
      for (const chunk of chunks) {
        imageBuffer.set(chunk, offset);
        offset += chunk.length;
      }

      console.log('Image data received:', imageBuffer.length, 'bytes');

      // Convert Uint8Array to Node.js Buffer for Cloudinary upload
      const buffer = Buffer.from(imageBuffer);

      // Upload to Cloudinary
      const uploadResult = await uploadToCloudinary(buffer, 'designer-agent/generated');

      if (!uploadResult.success) {
        return {
          success: false,
          error: uploadResult.error || 'Failed to upload to Cloudinary',
        };
      }

      return {
        success: true,
        imageUrl: uploadResult.url,
        cloudinaryUrl: uploadResult.url,
        publicId: uploadResult.publicId,
        logs: 'Image generated and uploaded to Cloudinary successfully',
      };
    }

    // Handle other output types (URL strings)
    let imageUrl: string | undefined;

    if (typeof output === 'string') {
      imageUrl = output;
    } else if (Array.isArray(output) && output.length > 0) {
      imageUrl = output[0];
    } else if (output && typeof output === 'object' && 'output' in output) {
      imageUrl = (output as any).output;
    }

    if (!imageUrl) {
      return {
        success: false,
        error: 'Could not extract image from Nano Banana response',
      };
    }

    // Upload URL to Cloudinary
    const uploadResult = await uploadUrlToCloudinary(imageUrl, 'designer-agent/generated');

    if (!uploadResult.success) {
      return {
        success: false,
        error: uploadResult.error || 'Failed to upload to Cloudinary',
      };
    }

    return {
      success: true,
      imageUrl,
      cloudinaryUrl: uploadResult.url,
      publicId: uploadResult.publicId,
      logs: 'Image generated and uploaded to Cloudinary successfully',
    };
  } catch (error: any) {
    console.error('Error generating image:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate image',
    };
  }
}

export async function uploadReferenceImage(
  fileBuffer: Buffer,
  filename: string
): Promise<string> {
  try {
    console.log('Uploading reference image to Cloudinary:', filename);

    const uploadResult = await uploadToCloudinary(fileBuffer, 'designer-agent/references');

    if (!uploadResult.success || !uploadResult.url) {
      throw new Error(uploadResult.error || 'Failed to upload to Cloudinary');
    }

    console.log('Reference image uploaded to Cloudinary:', uploadResult.url);

    return uploadResult.url;
  } catch (error: any) {
    console.error('Error uploading reference image:', error);
    throw new Error('Failed to upload reference image');
  }
}
