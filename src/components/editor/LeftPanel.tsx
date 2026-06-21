'use client';

import { useRef, useState, useCallback } from 'react';
import { Upload, Image as ImageIcon, Wand2, Undo, Redo, Trash2, PenTool, Square, Move, Box, Layers } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';
import { generateId, isImageFile } from '@/utils';
import { RoomPhoto, RoomBoundary } from '@/types';

export function LeftPanel() {
  const { 
    project, 
    setRoomPhoto, 
    setRoomScanUrl, 
    setLoading, 
    setError, 
    addBoundary, 
    removeBoundary, 
    undo, 
    redo 
  } = useEditorStore();
  
  const { roomPhoto, roomScanUrl, tool } = project;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scanInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState<'scan' | 'photo'>('scan');
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<{ x: number; y: number }[]>([]);
  const [scanFileName, setScanFileName] = useState<string>('');
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isImageFile(file.name)) {
      setError('Please upload a valid image file (JPG, PNG, WebP)');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError('Image must be smaller than 20MB');
      return;
    }

    setLoading(true, 'Processing your room photo...');
    setError(null);

    try {
      // Create object URL for immediate preview
      const url = URL.createObjectURL(file);

      // Get image dimensions
      const img = new Image();
      img.src = url;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const photo: RoomPhoto = {
        id: generateId(),
        url,
        width: img.width,
        height: img.height,
        boundaries: [],
        cameraPosition: { x: 0, y: 1.6, z: 3 },
        cameraRotation: { x: 0, y: 0, z: 0 },
        fov: 50,
      };

      setRoomPhoto(photo);
    } catch (err) {
      setError('Failed to process image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleScanUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'glb' && ext !== 'gltf') {
      setError('Please upload a valid 3D scan file (.glb or .gltf)');
      return;
    }

    setLoading(true, 'Loading 3D room scan...');
    setError(null);

    try {
      const url = URL.createObjectURL(file);
      setRoomScanUrl(url);
      setScanFileName(file.name);
    } catch (err) {
      setError('Failed to load 3D scan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const removeRoomScan = () => {
    setRoomScanUrl(null);
    setScanFileName('');
  };

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current || !roomPhoto) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    if (tool === 'draw-wall' || tool === 'draw-floor') {
      if (!isDrawing) {
        setIsDrawing(true);
        setCurrentPoints([{ x, y }]);
      } else {
        const newPoints = [...currentPoints, { x, y }];
        setCurrentPoints(newPoints);

        // Double click or right click to finish
        if (e.detail === 2 || e.button === 2) {
          const boundary: RoomBoundary = {
            id: generateId(),
            points: newPoints,
            type: tool === 'draw-wall' ? 'wall' : 'floor',
            height: tool === 'draw-wall' ? 2.8 : undefined,
          };
          addBoundary(boundary);
          setIsDrawing(false);
          setCurrentPoints([]);
        }
      }
    }
  }, [tool, isDrawing, currentPoints, roomPhoto, addBoundary]);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isDrawing) {
      const boundary: RoomBoundary = {
        id: generateId(),
        points: currentPoints,
        type: tool === 'draw-wall' ? 'wall' : 'floor',
        height: tool === 'draw-wall' ? 2.8 : undefined,
      };
      addBoundary(boundary);
      setIsDrawing(false);
      setCurrentPoints([]);
    }
  };

  return (
    <div className="w-72 bg-studio-panel border-r border-studio-200 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-studio-200">
        <h2 className="text-sm font-semibold text-studio-800">Room Setup</h2>
        <p className="text-xs text-studio-500 mt-0.5">Upload and define your space</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-studio-200 bg-studio-50/50">
        <button
          onClick={() => setActiveTab('scan')}
          className={`flex-1 py-2.5 text-xs font-medium text-center border-b-2 transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'scan'
              ? 'border-accent-500 text-accent-600 bg-white'
              : 'border-transparent text-studio-500 hover:text-studio-700'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          3D Scan (.glb)
        </button>
        <button
          onClick={() => setActiveTab('photo')}
          className={`flex-1 py-2.5 text-xs font-medium text-center border-b-2 transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'photo'
              ? 'border-accent-500 text-accent-600 bg-white'
              : 'border-transparent text-studio-500 hover:text-studio-700'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          2D Photo Setup
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'scan' ? (
          /* 3D Scan tab */
          <div className="p-4 space-y-4">
            {!roomScanUrl ? (
              <div
                onClick={() => scanInputRef.current?.click()}
                className="border-2 border-dashed border-studio-300 rounded-lg p-6 text-center cursor-pointer hover:border-accent-400 hover:bg-accent-55/10 transition-colors"
              >
                <Upload className="w-8 h-8 mx-auto text-studio-400 mb-2" />
                <p className="text-sm font-medium text-studio-700">Upload 3D Room Scan</p>
                <p className="text-xs text-studio-500 mt-1">GLB, GLTF files</p>
              </div>
            ) : (
              <div className="bg-studio-50 border border-studio-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <Box className="w-5 h-5 text-accent-500 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-studio-850 truncate">
                      {scanFileName || 'Room Scan Model'}
                    </p>
                    <p className="text-[10px] text-green-600 font-medium mt-0.5">Active base scene</p>
                  </div>
                </div>
                
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => scanInputRef.current?.click()}
                    className="flex-1 px-2.5 py-1.5 text-xs text-accent-600 hover:bg-accent-50 border border-accent-200 rounded-md font-medium transition-colors"
                  >
                    Replace
                  </button>
                  <button
                    onClick={removeRoomScan}
                    className="px-2.5 py-1.5 text-xs text-red-650 hover:bg-red-50 border border-red-200 rounded-md font-medium transition-colors flex items-center justify-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            )}

            <input
              ref={scanInputRef}
              type="file"
              accept=".glb,.gltf"
              onChange={handleScanUpload}
              className="hidden"
            />

            <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-amber-800 space-y-1.5">
              <p className="text-xs font-semibold">How to get a 3D scan?</p>
              <ul className="text-[10px] space-y-1 list-disc pl-3 text-amber-700 leading-normal">
                <li>Download a free app like <strong>Polycam</strong> or <strong>Luma AI</strong> on your mobile device.</li>
                <li>Follow instructions in the app to scan your room structure.</li>
                <li>Export the completed scan as a <strong>GLB</strong> or <strong>GLTF</strong> model.</li>
                <li>Upload that file here to set it as the primary 3D editing environment.</li>
              </ul>
            </div>
          </div>
        ) : (
          /* 2D Photo Setup Tab (Original workflow) */
          <div className="space-y-4 py-4">
            <div className="px-4">
              {!roomPhoto ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-studio-300 rounded-lg p-6 text-center cursor-pointer hover:border-accent-400 hover:bg-accent-50 transition-colors"
                >
                  <Upload className="w-8 h-8 mx-auto text-studio-400 mb-2" />
                  <p className="text-sm font-medium text-studio-700">Upload room photo</p>
                  <p className="text-xs text-studio-500 mt-1">JPG, PNG up to 20MB</p>
                </div>
              ) : (
                <div className="relative">
                  <div
                    ref={canvasRef}
                    className="relative rounded-lg overflow-hidden cursor-crosshair border border-studio-200"
                    onClick={handleCanvasClick}
                    onContextMenu={handleContextMenu}
                  >
                    <img
                      src={roomPhoto.url}
                      alt="Room"
                      className="w-full h-auto object-contain"
                      draggable={false}
                    />

                    {/* Drawing overlay */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                      {isDrawing && currentPoints.length > 1 && (
                        <polyline
                          points={currentPoints.map((p) => `${p.x * 100}%,${p.y * 100}%`).join(' ')}
                          fill="none"
                          stroke="#0ea5e9"
                          strokeWidth="2"
                          strokeDasharray="4 4"
                        />
                      )}
                      {roomPhoto.boundaries.map((b) => (
                        <polyline
                          key={b.id}
                          points={b.points.map((p) => `${p.x * 100}%,${p.y * 100}%`).join(' ')}
                          fill={b.type === 'floor' ? 'rgba(14, 165, 233, 0.1)' : 'none'}
                          stroke={b.type === 'wall' ? '#f59e0b' : '#0ea5e9'}
                          strokeWidth="2"
                        />
                      ))}
                    </svg>
                  </div>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-2 text-xs text-accent-600 hover:text-accent-700 font-medium flex items-center gap-1"
                  >
                    <Upload className="w-3 h-3" />
                    Replace photo
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {/* Drawing Tools */}
            {roomPhoto && (
              <div className="px-4 border-t border-studio-100 pt-3">
                <p className="text-xs font-medium text-studio-600 mb-2">Define Boundaries</p>
                <div className="flex gap-1">
                  <ToolButton tool="select" icon={<Move className="w-4 h-4" />} label="Select" />
                  <ToolButton tool="draw-wall" icon={<PenTool className="w-4 h-4" />} label="Wall" />
                  <ToolButton tool="draw-floor" icon={<Square className="w-4 h-4" />} label="Floor" />
                </div>
                <p className="text-[10px] text-studio-500 mt-1.5">
                  Click points to draw. Right-click to finish.
                </p>

                {roomPhoto.boundaries.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-studio-600 mb-1">Boundaries</p>
                    <div className="space-y-1">
                      {roomPhoto.boundaries.map((b) => (
                        <div key={b.id} className="flex items-center justify-between text-xs bg-studio-100 rounded px-2 py-1">
                          <span className="capitalize text-studio-700">{b.type} ({b.points.length} pts)</span>
                          <button
                            onClick={() => removeBoundary(b.id)}
                            className="text-studio-500 hover:text-red-500"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* AI Assist */}
            {roomPhoto && roomPhoto.boundaries.length === 0 && (
              <div className="px-4 border-t border-studio-100 pt-3">
                <button
                  onClick={() => {
                    setLoading(true, 'AI is analyzing your room...');
                    setTimeout(() => setLoading(false), 2000);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-accent-50 text-accent-700 rounded-lg text-sm font-medium hover:bg-accent-100 transition-colors"
                >
                  <Wand2 className="w-4 h-4" />
                  Auto-detect boundaries
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* History Controls */}
      <div className="p-4 border-t border-studio-200">
        <div className="flex gap-2">
          <button
            onClick={undo}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium text-studio-600 bg-studio-100 rounded hover:bg-studio-200 transition-colors"
          >
            <Undo className="w-3 h-3" />
            Undo
          </button>
          <button
            onClick={redo}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium text-studio-600 bg-studio-100 rounded hover:bg-studio-200 transition-colors"
          >
            <Redo className="w-3 h-3" />
            Redo
          </button>
        </div>
      </div>
    </div>
  );
}

function ToolButton({ tool, icon, label }: { tool: string; icon: React.ReactNode; label: string }) {
  const { project, setTool } = useEditorStore();
  const isActive = project.tool === tool;

  return (
    <button
      onClick={() => setTool(tool as any)}
      className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-lg text-xs font-medium transition-colors ${
        isActive
          ? 'bg-accent-500 text-white'
          : 'text-studio-600 hover:bg-studio-100'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
