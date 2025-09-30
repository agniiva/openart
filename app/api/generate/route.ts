import { NextRequest, NextResponse } from 'next/server';
import { generateImage } from '@/lib/nanoBanana';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, referenceImages, outputFormat } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Reference images are already Cloudinary URLs
    const imageInputUrls = referenceImages || [];

    const result = await generateImage({
      prompt,
      imageInputUrls,
      outputFormat: outputFormat || 'jpg',
    });

    if (result.success) {
      return NextResponse.json({
        success: true,
        imageUrl: result.imageUrl,
        cloudinaryUrl: result.cloudinaryUrl,
        publicId: result.publicId,
        logs: result.logs,
        metrics: result.metrics,
      });
    } else {
      return NextResponse.json(
        { error: result.error || 'Failed to generate image' },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Generate API error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
