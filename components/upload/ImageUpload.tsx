'use client';

import React, { useRef, useState } from 'react';
import { ReferenceImage } from '@/types';

interface ImageUploadProps {
  referenceImages: ReferenceImage[];
  onUpload: (image: ReferenceImage) => void;
  onRemove: (imageId: string) => void;
}

export default function ImageUpload({
  referenceImages,
  onUpload,
  onRemove,
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        // Upload to server
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error('Failed to upload image');
        }

        const data = await response.json();

        const referenceImage: ReferenceImage = {
          id: Date.now().toString() + i,
          url: data.path,
          filename: file.name,
          uploadedAt: new Date(),
        };

        onUpload(referenceImage);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  return (
    <div className="p-4 bg-white border-b border-gray-200">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Reference Images</h3>

      {/* Upload Area */}
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
          dragOver
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
        />
        {uploading ? (
          <p className="text-sm text-gray-600">Uploading...</p>
        ) : (
          <>
            <p className="text-sm text-gray-600">
              Click or drag images here
            </p>
            <p className="text-xs text-gray-400 mt-1">
              PNG, JPG, WebP
            </p>
          </>
        )}
      </div>

      {/* Reference Images List */}
      {referenceImages.length > 0 && (
        <div className="mt-4 space-y-2">
          {referenceImages.map((image) => (
            <div
              key={image.id}
              className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg"
            >
              <img
                src={image.url}
                alt={image.filename}
                className="w-12 h-12 object-cover rounded"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 truncate">{image.filename}</p>
                <p className="text-xs text-gray-500">
                  {new Date(image.uploadedAt).toLocaleTimeString()}
                </p>
              </div>
              <button
                onClick={() => onRemove(image.id)}
                className="text-red-500 hover:text-red-700 text-sm"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
