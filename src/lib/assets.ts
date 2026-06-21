import { AssetItem } from '@/types';

export const defaultAssets: AssetItem[] = [
  // Sofas
  {
    id: 'sofa-1',
    name: 'Modern Sofa',
    category: 'sofas',
    modelUrl: '/assets/models/sofa-modern.glb',
    thumbnailUrl: '/assets/thumbnails/sofa-modern.jpg',
    tags: ['living room', 'modern', 'comfortable'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 2.2, height: 0.85, depth: 0.95 },
  },
  {
    id: 'sofa-2',
    name: 'Sectional Sofa',
    category: 'sofas',
    modelUrl: '/assets/models/sectional.glb',
    thumbnailUrl: '/assets/thumbnails/sectional.jpg',
    tags: ['living room', 'large', 'corner'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 2.8, height: 0.85, depth: 1.8 },
  },
  // Chairs
  {
    id: 'chair-1',
    name: 'Accent Chair',
    category: 'chairs',
    modelUrl: '/assets/models/chair-accent.glb',
    thumbnailUrl: '/assets/thumbnails/chair-accent.jpg',
    tags: ['living room', 'bedroom', 'accent'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 0.75, height: 0.9, depth: 0.75 },
  },
  {
    id: 'chair-2',
    name: 'Dining Chair',
    category: 'chairs',
    modelUrl: '/assets/models/chair-dining.glb',
    thumbnailUrl: '/assets/thumbnails/chair-dining.jpg',
    tags: ['dining', 'kitchen', 'wood'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 0.5, height: 0.85, depth: 0.55 },
  },
  // Tables
  {
    id: 'table-1',
    name: 'Coffee Table',
    category: 'tables',
    modelUrl: '/assets/models/table-coffee.glb',
    thumbnailUrl: '/assets/thumbnails/table-coffee.jpg',
    tags: ['living room', 'center', 'low'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 1.2, height: 0.45, depth: 0.6 },
  },
  {
    id: 'table-2',
    name: 'Dining Table',
    category: 'tables',
    modelUrl: '/assets/models/table-dining.glb',
    thumbnailUrl: '/assets/thumbnails/table-dining.jpg',
    tags: ['dining', 'kitchen', 'family'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 1.8, height: 0.75, depth: 0.9 },
  },
  // Beds
  {
    id: 'bed-1',
    name: 'Queen Bed',
    category: 'beds',
    modelUrl: '/assets/models/bed-queen.glb',
    thumbnailUrl: '/assets/thumbnails/bed-queen.jpg',
    tags: ['bedroom', 'sleep', 'comfortable'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 1.6, height: 1.1, depth: 2.1 },
  },
  // Lighting
  {
    id: 'lamp-1',
    name: 'Floor Lamp',
    category: 'lighting',
    modelUrl: '/assets/models/lamp-floor.glb',
    thumbnailUrl: '/assets/thumbnails/lamp-floor.jpg',
    tags: ['lighting', 'ambient', 'tall'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 0.3, height: 1.6, depth: 0.3 },
  },
  {
    id: 'lamp-2',
    name: 'Table Lamp',
    category: 'lighting',
    modelUrl: '/assets/models/lamp-table.glb',
    thumbnailUrl: '/assets/thumbnails/lamp-table.jpg',
    tags: ['lighting', 'bedside', 'small'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 0.25, height: 0.45, depth: 0.25 },
  },
  // Decor
  {
    id: 'plant-1',
    name: 'Potted Plant',
    category: 'decor',
    modelUrl: '/assets/models/plant-potted.glb',
    thumbnailUrl: '/assets/thumbnails/plant-potted.jpg',
    tags: ['decor', 'nature', 'green'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 0.4, height: 0.8, depth: 0.4 },
  },
  {
    id: 'rug-1',
    name: 'Area Rug',
    category: 'decor',
    modelUrl: '/assets/models/rug-area.glb',
    thumbnailUrl: '/assets/thumbnails/rug-area.jpg',
    tags: ['decor', 'floor', 'texture'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 2.0, height: 0.02, depth: 1.5 },
  },
  // Storage
  {
    id: 'shelf-1',
    name: 'Bookshelf',
    category: 'storage',
    modelUrl: '/assets/models/shelf-books.glb',
    thumbnailUrl: '/assets/thumbnails/shelf-books.jpg',
    tags: ['storage', 'books', 'tall'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 0.8, height: 1.8, depth: 0.3 },
  },
  {
    id: 'cabinet-1',
    name: 'TV Cabinet',
    category: 'storage',
    modelUrl: '/assets/models/cabinet-tv.glb',
    thumbnailUrl: '/assets/thumbnails/cabinet-tv.jpg',
    tags: ['storage', 'media', 'low'],
    defaultScale: { x: 1, y: 1, z: 1 },
    dimensions: { width: 1.6, height: 0.5, depth: 0.45 },
  },
];

export const assetCategories = [
  { id: 'all', name: 'All Items', icon: 'LayoutGrid' },
  { id: 'sofas', name: 'Sofas', icon: 'Sofa' },
  { id: 'chairs', name: 'Chairs', icon: 'Armchair' },
  { id: 'tables', name: 'Tables', icon: 'Table' },
  { id: 'beds', name: 'Beds', icon: 'Bed' },
  { id: 'lighting', name: 'Lighting', icon: 'Lamp' },
  { id: 'storage', name: 'Storage', icon: 'Archive' },
  { id: 'decor', name: 'Decor', icon: 'Flower2' },
];

export const getAssetsByCategory = (category: string): AssetItem[] => {
  if (category === 'all') return defaultAssets;
  return defaultAssets.filter((asset) => asset.category === category);
};

export const getAssetById = (id: string): AssetItem | undefined =>
  defaultAssets.find((asset) => asset.id === id);
