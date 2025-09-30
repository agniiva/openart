import { NextRequest, NextResponse } from 'next/server';
import { uploadReferenceImage } from '@/lib/nanoBanana';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'File is required' },
        { status: 400 }
      );
    }

    // Convert File to Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload the file
    const relativePath = await uploadReferenceImage(buffer, file.name);

    return NextResponse.json({
      success: true,
      path: relativePath,
      filename: file.name,
    });
  } catch (error: any) {
    console.error('Upload API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to upload file' },
      { status: 500 }
    );
  }
}
