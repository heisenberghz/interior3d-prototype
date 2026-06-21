'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Grid } from '@react-three/drei';
import { useEditorStore } from '@/store/editorStore';
import { SceneContent } from './SceneContent';

export function Viewport3D() {
  const { project } = useEditorStore();
  const { viewMode } = project;

  return (
    <div className="canvas-container">
      <Canvas
        shadows
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#1a1d20' }}
      >
        <Suspense fallback={null}>
          <PerspectiveCamera
            makeDefault
            position={[0, 2, 8]}
            fov={45}
            near={0.1}
            far={100}
          />

          <OrbitControls
            makeDefault
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={2}
            maxDistance={20}
            maxPolarAngle={Math.PI / 2 - 0.05}
            target={[0, 1, 0]}
          />

          <ambientLight intensity={0.6} />
          <directionalLight
            position={[5, 10, 5]}
            intensity={1.2}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <pointLight position={[-5, 5, -5]} intensity={0.4} />

          <Grid
            position={[0, 0.01, 0]}
            args={[20, 20]}
            cellSize={1}
            cellThickness={0.5}
            cellColor="#6b7280"
            sectionSize={5}
            sectionThickness={1}
            sectionColor="#374151"
            fadeDistance={25}
            fadeStrength={1}
            infiniteGrid
          />

          <SceneContent />
        </Suspense>
      </Canvas>

      <ViewportOverlay viewMode={viewMode} />
    </div>
  );
}

function ViewportOverlay({ viewMode }: { viewMode: string }) {
  const { setViewMode } = useEditorStore();

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-studio-800/90 backdrop-blur rounded-lg p-1 shadow-lg">
      <button
        onClick={() => setViewMode('3d')}
        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
          viewMode === '3d' ? 'bg-accent-500 text-white' : 'text-studio-300 hover:text-white'
        }`}
      >
        3D View
      </button>
      <button
        onClick={() => setViewMode('before-after')}
        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
          viewMode === 'before-after' ? 'bg-accent-500 text-white' : 'text-studio-300 hover:text-white'
        }`}
      >
        Before / After
      </button>
      <button
        onClick={() => setViewMode('photo')}
        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
          viewMode === 'photo' ? 'bg-accent-500 text-white' : 'text-studio-300 hover:text-white'
        }`}
      >
        Original Photo
      </button>
    </div>
  );
}
