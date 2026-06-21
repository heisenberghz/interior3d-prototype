'use client';

import { useState } from 'react';
import { Search, Package, Palette, RotateCcw, Trash2, Lock, Unlock, Eye, EyeOff } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';
import { defaultAssets, assetCategories, getAssetsByCategory } from '@/lib/assets';
import { createSceneObject } from '@/utils';

export function RightPanel() {
  const { project, addObject, updateObject, removeObject, selectObject } = useEditorStore();
  const { selectedObjectId, objects } = project;
  const selectedObject = objects.find(o => o.id === selectedObjectId);

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'assets' | 'properties'>('assets');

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
      position: { x: 0, y: 0, z: 0 },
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
        <>
          {/* Search */}
          <div className="p-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-studio-400" />
              <input
                type="text"
                placeholder="Search furniture..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-studio-200 rounded-lg bg-studio-50 focus:outline-none focus:border-accent-400"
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
          <div className="flex-1 overflow-y-auto p-3">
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
        </>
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
                  <p className="text-sm font-medium text-studio-800">{selectedObject.name}</p>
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
