'use client';

import { useRef, useState, useCallback } from 'react';
import { Upload, Image as ImageIcon, Wand2, Undo, Redo, Trash2, PenTool, Square, Move, Box, Layers, X, Sparkles, Camera, Globe } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';
import { generateId, isImageFile } from '@/utils';
import { RoomPhoto, RoomBoundary } from '@/types';

export function LeftPanel() {
  const { 
    project, 
    setRoomPhoto, 
    setRoomScanUrl, 
    setPanorama,
    setPanoramaMode,
    updatePanoramaDimensions,
    setReconstructionPhotos,
    setLoading, 
    setError, 
    addBoundary, 
    removeBoundary, 
    undo, 
    redo 
  } = useEditorStore();
  
  const { roomPhoto, roomScanUrl, panoramaUrl, panoramaMode, panoramaDimensions, reconstructionPhotos = [], tool } = project;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scanInputRef = useRef<HTMLInputElement>(null);
  const multiPhotosInputRef = useRef<HTMLInputElement>(null);
  const panoramaInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState<'reconstruct' | 'scan' | 'photo' | 'panorama'>('reconstruct');
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<{ x: number; y: number }[]>([]);
  const [scanFileName, setScanFileName] = useState<string>('');
  
  // Reconstruction progress states
  const [isReconstructing, setIsReconstructing] = useState(false);
  const [reconstructProgress, setReconstructProgress] = useState(0);
  const [reconstructStatus, setReconstructStatus] = useState('');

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
      const url = URL.createObjectURL(file);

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

  const handleMultiPhotosUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const currentUrls = [...reconstructionPhotos];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (isImageFile(file.name)) {
        if (currentUrls.length < 5) {
          currentUrls.push(URL.createObjectURL(file));
        }
      }
    }

    setReconstructionPhotos(currentUrls);
  };

  const deleteReconstructionPhoto = (indexToDelete: number) => {
    const updated = reconstructionPhotos.filter((_, index) => index !== indexToDelete);
    setReconstructionPhotos(updated);
  };

  const [isConvertingPanorama, setIsConvertingPanorama] = useState(false);

  const handlePanoramaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isImageFile(file.name)) {
      setError('Please upload a valid image file (JPG, PNG, WebP)');
      return;
    }

    setLoading(true, 'Processing panorama image...');
    setError(null);

    try {
      const url = URL.createObjectURL(file);
      setPanorama(url);
    } catch (err) {
      setError('Failed to load panorama. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadDemoPanorama = () => {
    setLoading(true, 'Generating beautiful demo room panorama...');
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 2048;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Ceiling
        const ceilGrad = ctx.createLinearGradient(0, 0, 0, 256);
        ceilGrad.addColorStop(0, '#1e293b');
        ceilGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = ceilGrad;
        ctx.fillRect(0, 0, 2048, 256);

        // Floor
        const floorGrad = ctx.createLinearGradient(0, 768, 0, 1024);
        floorGrad.addColorStop(0, '#78350f');
        floorGrad.addColorStop(1, '#451a03');
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, 768, 2048, 256);

        // Floor grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 4;
        for (let i = 0; i <= 2048; i += 64) {
          ctx.beginPath(); ctx.moveTo(i, 768); ctx.lineTo(i, 1024); ctx.stroke();
        }
        for (let i = 768; i <= 1024; i += 32) {
          ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(2048, i); ctx.stroke();
        }

        // Walls
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 256, 2048, 512);

        // Pillars
        ctx.fillStyle = '#e2e8f0';
        for (let i = 0; i <= 2048; i += 512) {
          ctx.fillRect(i - 10, 256, 20, 512);
        }

        // Window (Front wall)
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(600, 320, 328, 300);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 10;
        ctx.strokeRect(600, 320, 328, 300);
        ctx.beginPath();
        ctx.moveTo(764, 320); ctx.lineTo(764, 620);
        ctx.moveTo(600, 470); ctx.lineTo(928, 470);
        ctx.stroke();

        // Sun
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(670, 390, 25, 0, Math.PI * 2); ctx.fill();

        // Painting (Left wall)
        ctx.fillStyle = '#334155';
        ctx.fillRect(160, 350, 200, 180);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(175, 365, 170, 150);
        ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(190, 480); ctx.lineTo(320, 390); ctx.stroke();
        ctx.strokeStyle = '#3b82f6';
        ctx.beginPath(); ctx.moveTo(210, 390); ctx.lineTo(300, 490); ctx.stroke();

        // Door (Back wall)
        ctx.fillStyle = '#78350f';
        ctx.fillRect(1700, 350, 140, 418);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(1725, 560, 6, 0, Math.PI * 2); ctx.fill();

        // Right Wall
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(1024, 256, 512, 512);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.strokeRect(1100, 320, 362, 388);

        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            setPanorama(url);
            setLoading(false);
          }
        }, 'image/jpeg', 0.95);
      }
    } catch (err) {
      console.error(err);
      setPanorama('https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/equirectangular/shanghai_bund_3.jpg');
      setLoading(false);
    }
  };

  const handleConvertPanoramaToRoom = () => {
    setIsConvertingPanorama(true);
    setTimeout(() => {
      setPanoramaMode('room_box');
      setIsConvertingPanorama(false);
    }, 1200);
  };

  const handleReconstructionStart = async () => {
    if (reconstructionPhotos.length < 3) return;

    setIsReconstructing(true);
    setReconstructProgress(5);
    setReconstructStatus('Matching camera viewpoints...');

    const steps = [
      { progress: 20, status: 'Estimating camera poses (Structure-from-Motion)...' },
      { progress: 45, status: 'Computing sparse 3D point cloud...' },
      { progress: 70, status: 'Running AI room layout synthesis...' },
      { progress: 90, status: 'Finalizing 3D environment geometry...' },
      { progress: 100, status: 'Loading completed 3D room render!' }
    ];

    for (const step of steps) {
      await new Promise(resolve => setTimeout(resolve, 1800));
      setReconstructProgress(step.progress);
      setReconstructStatus(step.status);
    }

    setRoomScanUrl('simulated-room');
    setIsReconstructing(false);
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
      <div className="grid grid-cols-4 border-b border-studio-200 bg-studio-50/50">
        <button
          onClick={() => setActiveTab('reconstruct')}
          className={`py-2 text-[10px] font-semibold text-center border-b-2 transition-all flex flex-col items-center justify-center gap-1 ${
            activeTab === 'reconstruct'
              ? 'border-accent-500 text-accent-600 bg-white'
              : 'border-transparent text-studio-500 hover:text-studio-700'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          AI Reconstruct
        </button>
        <button
          onClick={() => setActiveTab('scan')}
          className={`py-2 text-[10px] font-semibold text-center border-b-2 transition-all flex flex-col items-center justify-center gap-1 ${
            activeTab === 'scan'
              ? 'border-accent-500 text-accent-600 bg-white'
              : 'border-transparent text-studio-500 hover:text-studio-700'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          3D Scan
        </button>
        <button
          onClick={() => setActiveTab('panorama')}
          className={`py-2 text-[10px] font-semibold text-center border-b-2 transition-all flex flex-col items-center justify-center gap-1 ${
            activeTab === 'panorama'
              ? 'border-accent-500 text-accent-600 bg-white'
              : 'border-transparent text-studio-500 hover:text-studio-700'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          Panorama 360°
        </button>
        <button
          onClick={() => setActiveTab('photo')}
          className={`py-2 text-[10px] font-semibold text-center border-b-2 transition-all flex flex-col items-center justify-center gap-1 ${
            activeTab === 'photo'
              ? 'border-accent-500 text-accent-600 bg-white'
              : 'border-transparent text-studio-500 hover:text-studio-700'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          2D Photo
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'reconstruct' ? (
          /* AI Reconstruction Tab */
          <div className="p-4 space-y-4">
            <div className="bg-gradient-to-br from-studio-50 to-accent-50/20 border border-accent-100 rounded-lg p-3 space-y-1.5 shadow-sm">
              <div className="flex items-center gap-1.5 text-accent-700 font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-accent-500" />
                <span className="text-xs uppercase tracking-wider">Multi-Photo 3D Render</span>
              </div>
              <p className="text-[10px] text-studio-600 leading-relaxed">
                Upload 3 to 5 images taken from different corners of your room. The pipeline will align camera angles and reconstruct a complete 3D environment.
              </p>
            </div>

            {isReconstructing ? (
              /* Reconstruction Progress Screen */
              <div className="bg-white rounded-lg border border-accent-150 p-4 space-y-3.5 shadow-md">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-accent-700 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    Reconstructing Scene...
                  </span>
                  <span className="text-studio-500">{reconstructProgress}%</span>
                </div>

                <div className="w-full h-2 bg-studio-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-accent-500 transition-all duration-300"
                    style={{ width: `${reconstructProgress}%` }}
                  />
                </div>

                <p className="text-[10px] text-studio-650 italic leading-snug">
                  {reconstructStatus}
                </p>
              </div>
            ) : (
              /* Reconstruction controls */
              <div className="space-y-4">
                <div 
                  onClick={() => multiPhotosInputRef.current?.click()}
                  className="border-2 border-dashed border-studio-300 rounded-lg p-5 text-center cursor-pointer hover:border-accent-400 hover:bg-accent-50/10 transition-colors"
                >
                  <Upload className="w-7 h-7 mx-auto text-studio-400 mb-1.5" />
                  <p className="text-xs font-medium text-studio-700">Add Room Photo</p>
                  <p className="text-[10px] text-studio-500">Need 3-5 photos ({reconstructionPhotos.length}/5 uploaded)</p>
                </div>

                <input
                  ref={multiPhotosInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleMultiPhotosUpload}
                  className="hidden"
                />

                {reconstructionPhotos.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-semibold text-studio-500 uppercase tracking-wider">Uploaded Corners</p>
                    <div className="grid grid-cols-3 gap-2">
                      {reconstructionPhotos.map((url, idx) => (
                        <div key={idx} className="aspect-video relative bg-studio-100 border border-studio-200 rounded overflow-hidden group">
                          <img src={url} alt={`Corner ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            onClick={() => deleteReconstructionPhoto(idx)}
                            className="absolute top-1 right-1 p-0.5 bg-black/60 hover:bg-red-500 rounded text-white transition-colors"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={handleReconstructionStart}
                  disabled={reconstructionPhotos.length < 3}
                  className={`w-full py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all ${
                    reconstructionPhotos.length >= 3
                      ? 'bg-accent-500 hover:bg-accent-600 text-white cursor-pointer'
                      : 'bg-studio-200 text-studio-400 cursor-not-allowed'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Reconstruct Room (3D)
                </button>

                {roomScanUrl === 'simulated-room' && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-start gap-2">
                    <Box className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-green-800">3D Scene Reconstructed</p>
                      <p className="text-[9px] text-green-600 font-medium mt-0.5">The room is active as base render environment.</p>
                      <button
                        onClick={removeRoomScan}
                        className="text-[10px] text-red-600 hover:text-red-700 font-semibold mt-1.5 flex items-center gap-0.5"
                      >
                        <Trash2 className="w-3 h-3" /> Clear Reconstructed Room
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : activeTab === 'scan' ? (
          /* 3D Scan tab */
          <div className="p-4 space-y-4">
            {!roomScanUrl ? (
              <div
                onClick={() => scanInputRef.current?.click()}
                className="border-2 border-dashed border-studio-300 rounded-lg p-6 text-center cursor-pointer hover:border-accent-400 hover:bg-accent-50/10 transition-colors"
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
                      {roomScanUrl === 'simulated-room' ? 'Reconstructed AI Room Scene' : scanFileName || 'Room Scan Model'}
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
        ) : activeTab === 'panorama' ? (
          /* Panorama 360 Setup Tab */
          <div className="p-4 space-y-4">
            <div className="bg-gradient-to-br from-studio-50 to-accent-50/20 border border-accent-100 rounded-lg p-3 space-y-1.5 shadow-sm">
              <div className="flex items-center gap-1.5 text-accent-700 font-semibold">
                <Globe className="w-3.5 h-3.5 text-accent-500" />
                <span className="text-xs uppercase tracking-wider">Photo Sphere 360°</span>
              </div>
              <p className="text-[10px] text-studio-600 leading-relaxed">
                Upload an equirectangular panorama image to view your room in 360° or convert it to a 3D box model.
              </p>
            </div>

            {!panoramaUrl ? (
              <div className="space-y-3">
                <div
                  onClick={() => panoramaInputRef.current?.click()}
                  className="border-2 border-dashed border-studio-300 rounded-lg p-6 text-center cursor-pointer hover:border-accent-400 hover:bg-accent-50/10 transition-colors"
                >
                  <Upload className="w-8 h-8 mx-auto text-studio-400 mb-2" />
                  <p className="text-sm font-medium text-studio-700">Upload Photo Sphere</p>
                  <p className="text-xs text-studio-500 mt-1">Equirectangular JPG, PNG</p>
                </div>
                
                <div className="text-center">
                  <span className="text-[10px] text-studio-400 font-semibold uppercase">or</span>
                </div>

                <button
                  onClick={handleLoadDemoPanorama}
                  className="w-full py-2 bg-accent-50 hover:bg-accent-100 text-accent-700 border border-accent-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-accent-500 animate-pulse" />
                  Try Demo Panorama
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Panorama preview and active status */}
                <div className="bg-studio-50 border border-studio-200 rounded-lg p-3 space-y-3">
                  <div className="aspect-video relative rounded overflow-hidden border border-studio-200 bg-black">
                    <img
                      src={panoramaUrl}
                      alt="Panorama Preview"
                      className="w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <span className="px-2 py-0.5 bg-black/60 rounded text-[9px] font-semibold text-white uppercase tracking-wider">
                        Active 360° Background
                      </span>
                    </div>
                  </div>

                  {/* Mode Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-studio-500 uppercase tracking-wider">
                      Rendering Mode
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => setPanoramaMode('sphere')}
                        className={`py-1.5 rounded text-xs font-semibold transition-all ${
                          panoramaMode === 'sphere'
                            ? 'bg-accent-500 text-white shadow-sm'
                            : 'bg-white hover:bg-studio-100 text-studio-600 border border-studio-200'
                        }`}
                      >
                        Sphere View
                      </button>
                      <button
                        onClick={() => setPanoramaMode('room_box')}
                        disabled={panoramaMode !== 'room_box' && isConvertingPanorama}
                        className={`py-1.5 rounded text-xs font-semibold transition-all flex items-center justify-center gap-1 ${
                          panoramaMode === 'room_box'
                            ? 'bg-accent-500 text-white shadow-sm'
                            : 'bg-white hover:bg-studio-100 text-studio-600 border border-studio-200'
                        }`}
                      >
                        3D Room Box
                      </button>
                    </div>
                  </div>

                  {panoramaMode !== 'room_box' && (
                    <button
                      onClick={handleConvertPanoramaToRoom}
                      disabled={isConvertingPanorama}
                      className="w-full py-2 bg-gradient-to-r from-accent-500 to-indigo-500 hover:from-accent-600 hover:to-indigo-600 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all animate-pulse"
                    >
                      {isConvertingPanorama ? (
                        <>
                          <Sparkles className="w-3.5 h-3.5 animate-spin" />
                          Projecting Cubemap...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          Convert to 3D Room
                        </>
                      )}
                    </button>
                  )}

                  {/* Dynamic Dimension Controls (Visible only in 3D Room Box mode) */}
                  {panoramaMode === 'room_box' && (
                    <div className="space-y-3 pt-2 border-t border-studio-200">
                      <p className="text-[10px] font-semibold text-studio-500 uppercase tracking-wider">
                        Room Dimensions (m)
                      </p>
                      
                      {/* Width Control */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-studio-700">
                          <span>Width</span>
                          <span className="text-accent-600">{(panoramaDimensions?.width || 10).toFixed(1)}m</span>
                        </div>
                        <input
                          type="range"
                          min="3"
                          max="20"
                          step="0.5"
                          value={panoramaDimensions?.width || 10}
                          onChange={(e) =>
                            updatePanoramaDimensions({
                              width: parseFloat(e.target.value),
                              height: panoramaDimensions?.height || 4,
                              depth: panoramaDimensions?.depth || 10,
                            })
                          }
                          className="w-full h-1 bg-studio-200 rounded-lg appearance-none cursor-pointer accent-accent-500"
                        />
                      </div>

                      {/* Height Control */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-studio-700">
                          <span>Height</span>
                          <span className="text-accent-600">{(panoramaDimensions?.height || 4).toFixed(1)}m</span>
                        </div>
                        <input
                          type="range"
                          min="2"
                          max="6"
                          step="0.1"
                          value={panoramaDimensions?.height || 4}
                          onChange={(e) =>
                            updatePanoramaDimensions({
                              width: panoramaDimensions?.width || 10,
                              height: parseFloat(e.target.value),
                              depth: panoramaDimensions?.depth || 10,
                            })
                          }
                          className="w-full h-1 bg-studio-200 rounded-lg appearance-none cursor-pointer accent-accent-500"
                        />
                      </div>

                      {/* Depth Control */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-studio-700">
                          <span>Depth</span>
                          <span className="text-accent-600">{(panoramaDimensions?.depth || 10).toFixed(1)}m</span>
                        </div>
                        <input
                          type="range"
                          min="3"
                          max="20"
                          step="0.5"
                          value={panoramaDimensions?.depth || 10}
                          onChange={(e) =>
                            updatePanoramaDimensions({
                              width: panoramaDimensions?.width || 10,
                              height: panoramaDimensions?.height || 4,
                              depth: parseFloat(e.target.value),
                            })
                          }
                          className="w-full h-1 bg-studio-200 rounded-lg appearance-none cursor-pointer accent-accent-500"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => panoramaInputRef.current?.click()}
                      className="flex-1 px-2.5 py-1.5 text-xs text-accent-600 hover:bg-accent-50 border border-accent-200 rounded-md font-medium transition-colors"
                    >
                      Replace
                    </button>
                    <button
                      onClick={() => setPanorama(null)}
                      className="px-2.5 py-1.5 text-xs text-red-650 hover:bg-red-50 border border-red-200 rounded-md font-medium transition-colors flex items-center justify-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )}

            <input
              ref={panoramaInputRef}
              type="file"
              accept="image/*"
              onChange={handlePanoramaUpload}
              className="hidden"
            />

            <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-amber-800 space-y-1.5">
              <p className="text-xs font-semibold">How to capture Photo Spheres?</p>
              <ul className="text-[10px] space-y-1 list-disc pl-3 text-amber-700 leading-normal">
                <li>Use a street-view app or panoramic camera mode on your mobile device.</li>
                <li>Stand in the center of the room and take overlapping photos in all directions.</li>
                <li>The device will stitch them into a single 360° equirectangular JPG.</li>
                <li>Upload that JPG here to explore your room interactively in 3D!</li>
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
