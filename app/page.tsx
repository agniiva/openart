'use client';

import { useState } from 'react';
import ChatInterface from '@/components/chat/ChatInterface';
import DesignCanvas from '@/components/canvas/DesignCanvas';
import ImageUpload from '@/components/upload/ImageUpload';
import { Message, ReferenceImage, GeneratedImage } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [referenceImages, setReferenceImages] = useState<ReferenceImage[]>([]);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (content: string) => {
    // Add user message
    const userMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Send to AI agent
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          conversationHistory: messages,
          referenceImages: referenceImages.map((img) => img.url),
          generatedImages: generatedImages.map((img) => img.cloudinaryUrl || img.url),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from agent');
      }

      const data = await response.json();

      // Add assistant message
      const assistantMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // If agent wants to generate an image
      if (data.shouldGenerateImage && data.imagePrompt && referenceImages.length > 0) {
        // Generate image
        await handleGenerateImage(data.imagePrompt, data.selectedReferences);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateImage = async (
    prompt: string,
    selectedReferences?: string[]
  ) => {
    const refs = selectedReferences || referenceImages.map((img) => img.url);

    const generatingMessage: Message = {
      id: uuidv4(),
      role: 'assistant',
      content: '🎨 Generating image...',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, generatingMessage]);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          referenceImages: refs,
          outputFormat: 'jpg',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate image');
      }

      const data = await response.json();

      if (data.success) {
        const newGeneratedImage: GeneratedImage = {
          id: uuidv4(),
          url: data.imageUrl,
          cloudinaryUrl: data.cloudinaryUrl,
          publicId: data.publicId,
          prompt,
          referenceImages: refs,
          createdAt: new Date(),
          position: {
            x: 100 + generatedImages.length * 50,
            y: 100 + generatedImages.length * 50,
          },
        };

        setGeneratedImages((prev) => [...prev, newGeneratedImage]);

        const successMessage: Message = {
          id: uuidv4(),
          role: 'assistant',
          content: '✅ Image generated successfully! You can see it on the canvas.',
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev.slice(0, -1), successMessage]);
      } else {
        throw new Error(data.error || 'Failed to generate image');
      }
    } catch (error: any) {
      console.error('Error generating image:', error);
      const errorMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: `❌ Failed to generate image: ${error.message}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev.slice(0, -1), errorMessage]);
    }
  };

  const handleImageUpload = (image: ReferenceImage) => {
    setReferenceImages((prev) => [...prev, image]);
  };

  const handleImageRemove = (imageId: string) => {
    setReferenceImages((prev) => prev.filter((img) => img.id !== imageId));
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Left Sidebar - Chat and Upload */}
      <div className="w-[400px] flex flex-col">
        <ImageUpload
          referenceImages={referenceImages}
          onUpload={handleImageUpload}
          onRemove={handleImageRemove}
        />
        <div className="flex-1 overflow-hidden">
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            onImageUpload={handleImageUpload}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Right - Canvas */}
      <div className="flex-1">
        <DesignCanvas images={generatedImages} />
      </div>
    </div>
  );
}
