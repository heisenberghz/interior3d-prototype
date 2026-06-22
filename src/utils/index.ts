import { v4 as uuidv4 } from 'uuid';
import { Vector3, Project, SceneObject } from '@/types';

export const generateId = (): string => uuidv4();

export const defaultVector3 = (): Vector3 => ({ x: 0, y: 0, z: 0 });

export const createDefaultProject = (): Project => ({
  id: generateId(),
  name: 'Untitled Room',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  roomPhoto: null,
  roomScanUrl: null,
  panoramaUrl: null,
  panoramaMode: null,
  panoramaDimensions: { width: 10, height: 4, depth: 10 },
  meshyApiKey: null,
  reconstructionPhotos: [],
  objects: [],
  selectedObjectId: null,
  viewMode: '3d',
  tool: 'select',
});

export const createSceneObject = (
  partial: Partial<SceneObject> & { modelUrl: string; name: string; category: string }
): SceneObject => ({
  id: generateId(),
  type: 'furniture',
  position: { x: 0, y: 0, z: 0 },
  rotation: { x: 0, y: 0, z: 0 },
  scale: { x: 1, y: 1, z: 1 },
  visible: true,
  locked: false,
  ...partial,
});

export const deepClone = <T>(obj: T): T => JSON.parse(JSON.stringify(obj));

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

export const snapToGrid = (value: number, gridSize: number = 0.1): number =>
  Math.round(value / gridSize) * gridSize;

export const formatDimension = (meters: number): string =>
  `${meters.toFixed(2)}m`;

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

export const getFileExtension = (filename: string): string => {
  const parts = filename.split('.');
  return parts.length > 1 ? parts.pop()!.toLowerCase() : '';
};

export const isImageFile = (filename: string): boolean => {
  const ext = getFileExtension(filename);
  return ['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(ext);
};

export const normalizePoint = (
  x: number,
  y: number,
  containerWidth: number,
  containerHeight: number
): { x: number; y: number } => ({
  x: x / containerWidth,
  y: y / containerHeight,
});
