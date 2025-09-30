'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as fabric from 'fabric';
import { GeneratedImage } from '@/types';

interface DesignCanvasProps {
  images: GeneratedImage[];
  onImageSelect?: (image: GeneratedImage) => void;
}

export default function DesignCanvas({ images, onImageSelect }: DesignCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const [drawingMode, setDrawingMode] = useState(false);
  const [brushColor, setBrushColor] = useState('#000000');
  const [brushWidth, setBrushWidth] = useState(2);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize Fabric canvas
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: window.innerWidth - 400, // Account for sidebar width
      height: window.innerHeight,
      backgroundColor: '#f5f5f5',
    });

    fabricCanvasRef.current = canvas;

    // Enable drawing mode
    canvas.isDrawingMode = drawingMode;
    if (canvas.freeDrawingBrush) {
      canvas.freeDrawingBrush.color = brushColor;
      canvas.freeDrawingBrush.width = brushWidth;
    }

    // Handle window resize
    const handleResize = () => {
      canvas.setWidth(window.innerWidth - 400);
      canvas.setHeight(window.innerHeight);
      canvas.renderAll();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.dispose();
    };
  }, []);

  useEffect(() => {
    if (!fabricCanvasRef.current) return;

    const canvas = fabricCanvasRef.current;
    canvas.isDrawingMode = drawingMode;
    if (canvas.freeDrawingBrush) {
      canvas.freeDrawingBrush.color = brushColor;
      canvas.freeDrawingBrush.width = brushWidth;
    }
  }, [drawingMode, brushColor, brushWidth]);

  useEffect(() => {
    if (!fabricCanvasRef.current) return;

    const canvas = fabricCanvasRef.current;

    // Add new images to canvas
    images.forEach((img) => {
      // Check if image is already on canvas
      const exists = canvas.getObjects().some((obj: any) => obj.imageId === img.id);
      if (exists) return;

      fabric.Image.fromURL(img.cloudinaryUrl || img.url, {
        crossOrigin: 'anonymous',
      }).then((fabricImg) => {
        // Scale image to reasonable size
        const maxWidth = 400;
        const scale = fabricImg.width! > maxWidth ? maxWidth / fabricImg.width! : 1;

        fabricImg.scale(scale);
        fabricImg.set({
          left: img.position?.x || 100,
          top: img.position?.y || 100,
          selectable: true,
          hasControls: true,
        });

        // Store reference to original image data
        (fabricImg as any).imageId = img.id;

        canvas.add(fabricImg);
        canvas.renderAll();
      });
    });
  }, [images]);

  const clearCanvas = () => {
    if (!fabricCanvasRef.current) return;
    fabricCanvasRef.current.clear();
    fabricCanvasRef.current.backgroundColor = '#f5f5f5';
    fabricCanvasRef.current.renderAll();
  };

  const exportCanvas = () => {
    if (!fabricCanvasRef.current) return;
    const dataURL = fabricCanvasRef.current.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: 1,
    });

    // Create download link
    const link = document.createElement('a');
    link.download = 'design-export.png';
    link.href = dataURL;
    link.click();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 p-3 flex items-center space-x-4">
        <button
          onClick={() => setDrawingMode(!drawingMode)}
          className={`px-4 py-2 rounded-lg transition-colors ${
            drawingMode
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {drawingMode ? '✏️ Drawing' : '🖱️ Select'}
        </button>

        {drawingMode && (
          <>
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-600">Color:</label>
              <input
                type="color"
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
                className="w-10 h-10 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-600">Width:</label>
              <input
                type="range"
                min="1"
                max="20"
                value={brushWidth}
                onChange={(e) => setBrushWidth(Number(e.target.value))}
                className="w-32"
              />
              <span className="text-sm text-gray-600">{brushWidth}px</span>
            </div>
          </>
        )}

        <div className="flex-1"></div>

        <button
          onClick={clearCanvas}
          className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
        >
          🗑️ Clear
        </button>

        <button
          onClick={exportCanvas}
          className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
        >
          💾 Export
        </button>
      </div>

      {/* Canvas */}
      <div className="flex-1 overflow-hidden">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
