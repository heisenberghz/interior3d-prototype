'use client';

import { useState, useRef } from 'react';
import { Search, Package, Palette, RotateCcw, Trash2, Lock, Unlock, Eye, EyeOff, Wand2, Sparkles, Key, Upload, FileText } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';
import { defaultAssets, assetCategories, getAssetsByCategory } from '@/lib/assets';
import { createSceneObject } from '@/utils';

export function RightPanel() {
  const { 
    project, 
    addObject, 
    updateObject, 
    removeObject, 
    selectObject,
    setMeshyApiKey,
    setError 
  } = useEditorStore();
  
  const { selectedObjectId, objects, meshyApiKey } = project;
  const selectedObject = objects.find(o => o.id === selectedObjectId);

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'assets' | 'properties'>('assets');

  // AI Sketch to 3D State
  const [sketchFile, setSketchFile] = useState<File | null>(null);
  const [sketchPreview, setSketchPreview] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('chairs');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStatus, setGenerationStatus] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleSketchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSketchFile(file);
    setSketchPreview(URL.createObjectURL(file));
  };

  const handleGenerate = async () => {
    if (!sketchFile) return;
    setIsGenerating(true);
    setGenerationProgress(5);
    setGenerationStatus('Preparing sketch...');

    const apiKey = meshyApiKey;

    if (!apiKey || apiKey.trim() === '') {
      // Simulation mode
      const steps = [
        { progress: 15, status: 'Uploading sketch (Simulation Mode)...' },
        { progress: 35, status: 'Analyzing outline geometry...' },
        { progress: 60, status: 'Generating voxel point cloud...' },
        { progress: 85, status: 'Reconstructing mesh and textures...' },
        { progress: 100, status: 'Spawning 3D object in scene...' },
      ];

      for (const step of steps) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        setGenerationProgress(step.progress);
        setGenerationStatus(step.status);
      }

      // Find a matching asset category to spawn a default model
      const categoryMap: Record<string, string> = {
        sofas: '/assets/models/sofa-modern.glb',
        chairs: '/assets/models/chair-accent.glb',
        tables: '/assets/models/table-coffee.glb',
        beds: '/assets/models/bed-queen.glb',
        lighting: '/assets/models/lamp-floor.glb',
        decor: '/assets/models/plant-potted.glb',
        storage: '/assets/models/shelf-books.glb',
      };

      const modelUrl = categoryMap[selectedCategory] || '/assets/models/chair-accent.glb';
      const categoryNameMap: Record<string, string> = {
        sofas: 'Sofa',
        chairs: 'Chair',
        tables: 'Coffee Table',
        beds: 'Queen Bed',
        lighting: 'Floor Lamp',
        decor: 'Potted Plant',
        storage: 'Bookshelf',
      };

      const newObject = createSceneObject({
        name: `AI Simulated ${categoryNameMap[selectedCategory] || 'Furniture'}`,
        category: selectedCategory,
        modelUrl: modelUrl,
        position: { x: 0, y: 0.5, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
      });

      addObject(newObject);
      setIsGenerating(false);
      setSketchFile(null);
      setSketchPreview(null);
      return;
    }

    // Real API mode
    try {
      setGenerationProgress(10);
      setGenerationStatus('Encoding image...');
      const base64Image = await convertToBase64(sketchFile);

      setGenerationProgress(25);
      setGenerationStatus('Submitting sketch to Meshy.ai API...');

      const response = await fetch('/api/meshy', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image_url: base64Image,
          model_type: 'standard',
        }),
      });

      const startData = await response.json();
      if (!response.ok) {
        throw new Error(startData.error || 'Failed to submit task to Meshy.ai');
      }

      const taskId = startData.result;
      setGenerationProgress(40);
      setGenerationStatus('Task created. Initializing reconstruction...');

      // Poll task status
      let succeeded = false;
      let attempts = 0;
      const maxAttempts = 150; // 10 minutes max

      while (!succeeded && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 4000));
        attempts++;

        const statusResponse = await fetch(`/api/meshy?taskId=${taskId}`, {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
          },
        });

        const statusData = await statusResponse.json();
        if (!statusResponse.ok) {
          throw new Error(statusData.error || 'Failed to check task status');
        }

        const status = statusData.status;
        const progress = statusData.progress || 0;

        // Map 0-100% API progress to 40-95% UI progress
        const mappedProgress = Math.floor(40 + (progress / 100) * 55);
        setGenerationProgress(mappedProgress);
        setGenerationStatus(`AI Generation: ${status} (${progress}%)`);

        if (status === 'SUCCEEDED') {
          succeeded = true;
          setGenerationProgress(100);
          setGenerationStatus('Adding model to scene...');

          const glbUrl = statusData.model_urls?.glb;
          if (!glbUrl) {
            throw new Error('No GLB format found in generated models.');
          }

          const newObject = createSceneObject({
            name: `AI Sketch ${selectedCategory.slice(0, -1)}`,
            category: selectedCategory,
            modelUrl: glbUrl,
            position: { x: 0, y: 0.5, z: 0 },
            scale: { x: 1, y: 1, z: 1 },
          });

          addObject(newObject);
          break;
        } else if (status === 'FAILED') {
          throw new Error(statusData.task_error?.message || 'Meshy.ai model generation failed');
        }
      }

      if (!succeeded) {
        throw new Error('AI generation timed out. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during AI generation.');
    } finally {
      setIsGenerating(false);
      setSketchFile(null);
      setSketchPreview(null);
    }
  };

  const filteredAssets = getAssetsByCategory(activeCategory).filter(asset =>
    asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    asset.tags.some(tag => tag.includes(searchQuery.toLowerCase()))
  );

  const handleAssetClick = (assetId: string) => {
    const asset = defaultAssets.find(a => a.id === assetId);
    if (!asset) return;

    const newObject = createSceneObject({
      name: asset.name,
      category: asset.category,
      modelUrl: asset.modelUrl,
      thumbnailUrl: asset.thumbnailUrl,
      position: { x: 0, y: 0.5, z: 0 },
      scale: asset.defaultScale,
    });
    addObject(newObject);
  };

  return (
    <div className="w-80 bg-studio-panel border-l border-studio-200 flex flex-col h-full">
      {/* Tabs */}
      <div className="flex border-b border-studio-200">
        <TabButton
          active={activeTab === 'assets'}
          onClick={() => setActiveTab('assets')}
          icon={<Package className="w-4 h-4" />}
          label="Assets"
        />
        <TabButton
          active={activeTab === 'properties'}
          onClick={() => setActiveTab('properties')}
          icon={<Palette className="w-4 h-4" />}
          label="Properties"
        />
      </div>

      {activeTab === 'assets' ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* AI Sketch-to-3D Panel */}
          <div className="p-3 border-b border-studio-200 bg-gradient-to-br from-studio-50 to-accent-50/20">
            <div className="flex items-center gap-1.5 text-accent-700 font-semibold mb-2">
              <Wand2 className="w-4 h-4 animate-pulse" />
              <span className="text-xs uppercase tracking-wider">AI Sketch to 3D</span>
            </div>

            <div className="space-y-2.5">
              {/* API Key field */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold text-studio-500 flex items-center gap-1">
                    <Key className="w-3 h-3" />
                    Meshy.ai API Key
                  </label>
                  <button
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="text-[10px] text-accent-600 hover:text-accent-700 font-medium"
                  >
                    {showApiKey ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  type={showApiKey ? 'text' : 'password'}
                  placeholder="Paste msy_... key (runs simulated if blank)"
                  value={meshyApiKey || ''}
                  onChange={e => setMeshyApiKey(e.target.value)}
                  className="w-full px-2 py-1 text-xs border border-studio-200 rounded bg-white focus:outline-none focus:border-accent-400"
                />
              </div>

              {isGenerating ? (
                /* Generating overlay */
                <div className="bg-white rounded-lg border border-accent-100 p-3 space-y-2.5 shadow-sm">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-accent-700 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 animate-spin" />
                      Generating...
                    </span>
                    <span className="text-[10px] text-studio-500 font-medium">{generationProgress}%</span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full h-1.5 bg-studio-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-accent-500 transition-all duration-350"
                      style={{ width: `${generationProgress}%` }}
                    />
                  </div>

                  <p className="text-[10px] text-studio-650 italic truncate">
                    {generationStatus}
                  </p>
                </div>
              ) : (
                /* Sketch Uploader */
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-8 space-y-2">
                    {/* Category Selection */}
                    <div className="space-y-0.5">
                      <label className="text-[9px] font-semibold text-studio-500">Object Type</label>
                      <select
                        value={selectedCategory}
                        onChange={e => setSelectedCategory(e.target.value)}
                        className="w-full px-1.5 py-1 text-xs border border-studio-200 rounded bg-white focus:outline-none focus:border-accent-400 font-medium"
                      >
                        <option value="chairs">Chair / Armchair</option>
                        <option value="sofas">Sofa / Couch</option>
                        <option value="tables">Table / Desk</option>
                        <option value="beds">Bed / Mattress</option>
                        <option value="lighting">Lamp / Light</option>
                        <option value="decor">Decor / Accessory</option>
                        <option value="storage">Storage / Cabinet</option>
                      </select>
                    </div>

                    <button
                      onClick={handleGenerate}
                      disabled={!sketchFile}
                      className={`w-full py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all ${
                        sketchFile 
                          ? 'bg-accent-500 hover:bg-accent-600 text-white cursor-pointer' 
                          : 'bg-studio-200 text-studio-400 cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate 3D
                    </button>
                  </div>

                  {/* Thumbnail / Upload Box */}
                  <div className="col-span-4 flex flex-col">
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className={`flex-1 aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors relative overflow-hidden ${
                        sketchPreview 
                          ? 'border-accent-300 bg-white' 
                          : 'border-studio-300 hover:border-accent-400 hover:bg-accent-50/10'
                      }`}
                    >
                      {sketchPreview ? (
                        <>
                          <img 
                            src={sketchPreview} 
                            alt="Sketch Preview" 
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 flex items-center justify-center text-[10px] text-white font-medium transition-opacity">
                            Change
                          </div>
                        </>
                      ) : (
                        <div className="text-center p-1">
                          <Upload className="w-5 h-5 mx-auto text-studio-400 mb-0.5" />
                          <span className="text-[9px] text-studio-500 font-medium leading-none block">Sketch</span>
                        </div>
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleSketchChange}
                      className="hidden"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Library Search */}
          <div className="p-3">
            <p className="text-[10px] font-semibold text-studio-500 uppercase tracking-wider mb-2">Preset Models</p>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-studio-400" />
              <input
                type="text"
                placeholder="Search furniture..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-studio-200 rounded-lg bg-studio-50 focus:outline-none focus:border-accent-400"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="px-3 pb-2 flex gap-1 overflow-x-auto">
            {assetCategories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat.id
                    ? 'bg-accent-500 text-white'
                    : 'bg-studio-100 text-studio-600 hover:bg-studio-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Asset Grid */}
          <div className="flex-1 overflow-y-auto p-3 border-t border-studio-100">
            <div className="grid grid-cols-2 gap-2">
              {filteredAssets.map(asset => (
                <div
                  key={asset.id}
                  onClick={() => handleAssetClick(asset.id)}
                  className="group relative bg-studio-50 rounded-lg border border-studio-200 p-2 cursor-pointer hover:border-accent-300 hover:shadow-sm transition-all"
                >
                  <div className="aspect-square bg-studio-200 rounded mb-2 flex items-center justify-center">
                    <div className="text-xs text-studio-500">{asset.name[0]}</div>
                  </div>
                  <p className="text-xs font-medium text-studio-700 truncate">{asset.name}</p>
                  <p className="text-[10px] text-studio-500">
                    {asset.dimensions ? `${asset.dimensions.width}x${asset.dimensions.depth}m` : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3">
          {!selectedObject ? (
            <div className="text-center py-8 text-studio-400">
              <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Select an object to edit properties</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-studio-800 truncate max-w-[150px]">{selectedObject.name}</p>
                  <p className="text-xs text-studio-500 capitalize">{selectedObject.type}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => updateObject(selectedObject.id, { visible: !selectedObject.visible })}
                    className="p-1.5 rounded hover:bg-studio-100 text-studio-500"
                  >
                    {selectedObject.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => updateObject(selectedObject.id, { locked: !selectedObject.locked })}
                    className="p-1.5 rounded hover:bg-studio-100 text-studio-500"
                  >
                    {selectedObject.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => removeObject(selectedObject.id)}
                    className="p-1.5 rounded hover:bg-red-50 text-studio-500 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <PropertyGroup title="Position">
                <Vector3Input
                  value={selectedObject.position}
                  onChange={(axis, value) =>
                    updateObject(selectedObject.id, {
                      position: { ...selectedObject.position, [axis]: value }
                    })
                  }
                  labels={['X', 'Y', 'Z']}
                />
              </PropertyGroup>

              <PropertyGroup title="Rotation">
                <Vector3Input
                  value={selectedObject.rotation}
                  onChange={(axis, value) =>
                    updateObject(selectedObject.id, {
                      rotation: { ...selectedObject.rotation, [axis]: value }
                    })
                  }
                  labels={['X', 'Y', 'Z']}
                  step={0.1}
                  format={v => `${(v * 180 / Math.PI).toFixed(0)}`}
                  parse={v => parseFloat(v) * Math.PI / 180}
                />
              </PropertyGroup>

              <PropertyGroup title="Scale">
                <Vector3Input
                  value={selectedObject.scale}
                  onChange={(axis, value) =>
                    updateObject(selectedObject.id, {
                      scale: { ...selectedObject.scale, [axis]: value }
                    })
                  }
                  labels={['X', 'Y', 'Z']}
                  step={0.05}
                />
                <button
                  onClick={() => updateObject(selectedObject.id, {
                    scale: { x: 1, y: 1, z: 1 }
                  })}
                  className="mt-2 text-xs text-accent-600 hover:text-accent-700 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset scale
                </button>
              </PropertyGroup>

              <PropertyGroup title="Appearance">
                <div className="flex gap-2 flex-wrap">
                  {['#ffffff', '#e8e4df', '#d4c5b5', '#8b7355', '#4a5568', '#2d3748', '#c53030', '#2b6cb0'].map(color => (
                    <button
                      key={color}
                      onClick={() => updateObject(selectedObject.id, { color })}
                      className={`w-6 h-6 rounded-full border-2 ${
                        selectedObject.color === color ? 'border-accent-500' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </PropertyGroup>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
        active ? 'text-accent-600 border-b-2 border-accent-500' : 'text-studio-500 hover:text-studio-700'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function PropertyGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold text-studio-600 uppercase tracking-wider mb-2">{title}</p>
      {children}
    </div>
  );
}

function Vector3Input({ value, onChange, labels, step = 0.01, format, parse }: {
  value: { x: number; y: number; z: number };
  onChange: (axis: 'x' | 'y' | 'z', value: number) => void;
  labels: string[];
  step?: number;
  format?: (v: number) => string;
  parse?: (v: string) => number;
}) {
  const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];

  const displayValue = (v: number) => format ? format(v) : v.toFixed(2);
  const parseValue = (v: string) => parse ? parse(v) : parseFloat(v);

  return (
    <div className="grid grid-cols-3 gap-2">
      {axes.map((axis, i) => (
        <div key={axis}>
          <label className="text-[10px] text-studio-500 uppercase">{labels[i]}</label>
          <input
            type="number"
            value={displayValue(value[axis])}
            onChange={e => onChange(axis, parseValue(e.target.value))}
            step={step}
            className="w-full mt-0.5 px-2 py-1 text-sm border border-studio-200 rounded bg-white focus:outline-none focus:border-accent-400"
          />
        </div>
      ))}
    </div>
  );
}
