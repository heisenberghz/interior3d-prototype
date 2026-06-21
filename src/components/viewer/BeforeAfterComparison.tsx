'use client';

import { useState, useRef } from 'react';
import { useEditorStore } from '@/store/editorStore';

export function BeforeAfterComparison() {
  const { project } = useEditorStore();
  const { roomPhoto } = project;
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pos = ((clientX - rect.left) / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, pos)));
  };

  const handleMouseDown = () => { isDragging.current = true; };
  const handleMouseUp = () => { isDragging.current = false; };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging.current) handleMove(e.clientX);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging.current) handleMove(e.touches[0].clientX);
  };

  if (!roomPhoto) {
    return (
      <div className="flex items-center justify-center h-full text-studio-500">
        <p>Upload a room photo to see before/after comparison</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full comparison-slider"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleMouseUp}
    >
      {/* Before: Original Photo */}
      <div className="absolute inset-0">
        <img
          src={roomPhoto.url}
          alt="Before"
          className="w-full h-full object-contain"
        />
        <span className="absolute top-4 left-4 px-2 py-1 bg-black/60 text-white text-xs rounded">
          Before
        </span>
      </div>

      {/* After: 3D Render placeholder */}
      <div
        className="absolute inset-0 after-image"
        style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
      >
        <div className="w-full h-full bg-studio-800 flex items-center justify-center">
          <div className="text-center text-studio-400">
            <p className="text-sm">3D Render Preview</p>
            <p className="text-xs mt-1">Render the scene to generate</p>
          </div>
        </div>
        <span className="absolute top-4 right-4 px-2 py-1 bg-accent-600/80 text-white text-xs rounded">
          After
        </span>
      </div>

      {/* Slider Handle */}
      <div
        className="slider-handle"
        style={{ left: `${sliderPosition}%` }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
          <svg className="w-4 h-4 text-studio-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </div>
      </div>
    </div>
  );
}
