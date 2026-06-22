export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface RoomBoundary {
  id: string;
  points: { x: number; y: number }[]; // 2D points in image space (0-1 normalized)
  type: 'wall' | 'floor' | 'ceiling';
  height?: number;
}

export interface SceneObject {
  id: string;
  type: 'furniture' | 'light' | 'decor' | 'wall' | 'floor';
  name: string;
  position: Vector3;
  rotation: Vector3;
  scale: Vector3;
  modelUrl: string;
  thumbnailUrl?: string;
  category: string;
  color?: string;
  material?: string;
  visible: boolean;
  locked: boolean;
}

export interface RoomPhoto {
  id: string;
  url: string;
  width: number;
  height: number;
  depthMap?: string; // URL to depth map
  boundaries: RoomBoundary[];
  cameraPosition: Vector3;
  cameraRotation: Vector3;
  fov: number;
}

export interface Project {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  roomPhoto: RoomPhoto | null;
  roomScanUrl: string | null;
  panoramaUrl: string | null;
  panoramaMode: 'sphere' | 'room_box' | null;
  panoramaDimensions: { width: number; height: number; depth: number } | null;
  meshyApiKey: string | null;
  reconstructionPhotos: string[];
  objects: SceneObject[];
  selectedObjectId: string | null;
  viewMode: '3d' | 'before-after' | 'photo' | 'panorama';
  tool: 'select' | 'draw-wall' | 'draw-floor' | 'place' | 'paint';
}

export interface AssetItem {
  id: string;
  name: string;
  category: string;
  modelUrl: string;
  thumbnailUrl: string;
  tags: string[];
  defaultScale: Vector3;
  dimensions?: { width: number; height: number; depth: number };
}

export interface EditorState {
  project: Project;
  isLoading: boolean;
  loadingMessage: string;
  error: string | null;
  undoStack: Project[];
  redoStack: Project[];
}

export type Tool = 'select' | 'draw-wall' | 'draw-floor' | 'place' | 'paint';
export type ViewMode = '3d' | 'before-after' | 'photo' | 'panorama';
