import { NextRequest, NextResponse } from 'next/server';
import { designerAgent } from '@/lib/agent/designer-agent';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, conversationHistory, referenceImages, generatedImages } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const response = await designerAgent.chat(message, {
      conversationHistory: conversationHistory || [],
      referenceImages: referenceImages || [],
      generatedImages: generatedImages || [],
    });

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
