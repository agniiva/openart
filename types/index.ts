export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ReferenceImage {
  id: string;
  url: string;
  filename: string;
  uploadedAt: Date;
}

export interface GeneratedImage {
  id: string;
  url: string;
  cloudinaryUrl?: string;
  publicId?: string;
  prompt: string;
  referenceImages: string[];
  createdAt: Date;
  position?: { x: number; y: number };
}

export interface NanoBananaRequest {
  prompt: string;
  image_input: string[];
  output_format?: 'jpg' | 'png' | 'webp';
}

export interface NanoBananaResponse {
  id: string;
  status: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled';
  output?: string;
  error?: string;
  logs?: string;
  metrics?: {
    predict_time: number;
    total_time: number;
  };
}

export interface CanvasObject {
  type: 'image' | 'drawing';
  id: string;
  data: any;
}
