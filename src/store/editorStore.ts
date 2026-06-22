import { create } from 'zustand';
import { createDefaultProject, deepClone, generateId } from '@/utils';
import { Project, SceneObject, Tool, ViewMode, RoomPhoto, RoomBoundary } from '@/types';

interface EditorStore {
  project: Project;
  isLoading: boolean;
  loadingMessage: string;
  error: string | null;
  undoStack: Project[];
  redoStack: Project[];

  // Actions
  setProject: (project: Project) => void;
  updateProject: (updates: Partial<Project>) => void;
  setLoading: (isLoading: boolean, message?: string) => void;
  setError: (error: string | null) => void;

  // Object management
  addObject: (object: SceneObject) => void;
  updateObject: (id: string, updates: Partial<SceneObject>) => void;
  removeObject: (id: string) => void;
  selectObject: (id: string | null) => void;

  // Room photo & scan
  setRoomPhoto: (photo: RoomPhoto) => void;
  setRoomScanUrl: (url: string | null) => void;
  setPanorama: (url: string | null) => void;
  setPanoramaMode: (mode: 'sphere' | 'room_box' | null) => void;
  updatePanoramaDimensions: (dimensions: { width: number; height: number; depth: number }) => void;
  setMeshyApiKey: (key: string | null) => void;
  setReconstructionPhotos: (photos: string[]) => void;
  addBoundary: (boundary: RoomBoundary) => void;
  removeBoundary: (id: string) => void;

  // Tool & view
  setTool: (tool: Tool) => void;
  setViewMode: (mode: ViewMode) => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;

  // Reset
  resetProject: () => void;
}

const MAX_HISTORY = 50;

export const useEditorStore = create<EditorStore>((set, get) => ({
  project: createDefaultProject(),
  isLoading: false,
  loadingMessage: '',
  error: null,
  undoStack: [],
  redoStack: [],

  setProject: (project) => set({ project }),

  updateProject: (updates) => {
    const { project, pushHistory } = get();
    pushHistory();
    set({
      project: {
        ...project,
        ...updates,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  setLoading: (isLoading, message = '') => 
    set({ isLoading, loadingMessage: message }),

  setError: (error) => set({ error }),

  addObject: (object) => {
    const { project, pushHistory } = get();
    pushHistory();
    set({
      project: {
        ...project,
        objects: [...project.objects, object],
        selectedObjectId: object.id,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  updateObject: (id, updates) => {
    const { project, pushHistory } = get();
    pushHistory();
    set({
      project: {
        ...project,
        objects: project.objects.map((obj) =>
          obj.id === id ? { ...obj, ...updates } : obj
        ),
        updatedAt: new Date().toISOString(),
      },
    });
  },

  removeObject: (id) => {
    const { project, pushHistory } = get();
    pushHistory();
    set({
      project: {
        ...project,
        objects: project.objects.filter((obj) => obj.id !== id),
        selectedObjectId: project.selectedObjectId === id ? null : project.selectedObjectId,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  selectObject: (id) => {
    const { project } = get();
    set({
      project: {
        ...project,
        selectedObjectId: id,
      },
    });
  },

  setRoomPhoto: (photo) => {
    const { project, pushHistory } = get();
    pushHistory();
    set({
      project: {
        ...project,
        roomPhoto: photo,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  setRoomScanUrl: (url) => {
    const { project, pushHistory } = get();
    pushHistory();
    set({
      project: {
        ...project,
        roomScanUrl: url,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  setPanorama: (url) => {
    const { project, pushHistory } = get();
    pushHistory();
    set({
      project: {
        ...project,
        panoramaUrl: url,
        panoramaMode: url ? 'sphere' : null,
        // If we load a panorama, we default the viewMode to 'panorama'
        viewMode: url ? 'panorama' : project.viewMode,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  setPanoramaMode: (mode) => {
    const { project, pushHistory } = get();
    pushHistory();
    set({
      project: {
        ...project,
        panoramaMode: mode,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  updatePanoramaDimensions: (dimensions) => {
    const { project, pushHistory } = get();
    pushHistory();
    set({
      project: {
        ...project,
        panoramaDimensions: dimensions,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  setMeshyApiKey: (key) => {
    const { project } = get();
    set({
      project: {
        ...project,
        meshyApiKey: key,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  setReconstructionPhotos: (photos) => {
    const { project } = get();
    set({
      project: {
        ...project,
        reconstructionPhotos: photos,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  addBoundary: (boundary) => {
    const { project, pushHistory } = get();
    if (!project.roomPhoto) return;
    pushHistory();
    set({
      project: {
        ...project,
        roomPhoto: {
          ...project.roomPhoto,
          boundaries: [...project.roomPhoto.boundaries, boundary],
        },
        updatedAt: new Date().toISOString(),
      },
    });
  },

  removeBoundary: (id) => {
    const { project, pushHistory } = get();
    if (!project.roomPhoto) return;
    pushHistory();
    set({
      project: {
        ...project,
        roomPhoto: {
          ...project.roomPhoto,
          boundaries: project.roomPhoto.boundaries.filter((b) => b.id !== id),
        },
        updatedAt: new Date().toISOString(),
      },
    });
  },

  setTool: (tool) => {
    const { project } = get();
    set({
      project: {
        ...project,
        tool,
      },
    });
  },

  setViewMode: (mode) => {
    const { project } = get();
    set({
      project: {
        ...project,
        viewMode: mode,
      },
    });
  },

  pushHistory: () => {
    const { project, undoStack } = get();
    const cloned = deepClone(project);
    const newStack = [cloned, ...undoStack].slice(0, MAX_HISTORY);
    set({ undoStack: newStack, redoStack: [] });
  },

  undo: () => {
    const { undoStack, redoStack, project } = get();
    if (undoStack.length === 0) return;
    const [previous, ...rest] = undoStack;
    set({
      project: previous,
      undoStack: rest,
      redoStack: [deepClone(project), ...redoStack].slice(0, MAX_HISTORY),
    });
  },

  redo: () => {
    const { undoStack, redoStack, project } = get();
    if (redoStack.length === 0) return;
    const [next, ...rest] = redoStack;
    set({
      project: next,
      undoStack: [deepClone(project), ...undoStack].slice(0, MAX_HISTORY),
      redoStack: rest,
    });
  },

  resetProject: () => {
    set({
      project: createDefaultProject(),
      undoStack: [],
      redoStack: [],
      error: null,
    });
  },
}));
