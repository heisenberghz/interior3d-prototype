'use client';

import { useEffect, useState } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';

export function RoomScanObject() {
  const { project } = useEditorStore();
  const { roomScanUrl } = project;
  const [gltf, setGltf] = useState<THREE.Group | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomScanUrl) {
      setGltf(null);
      setError(null);
      return;
    }

    const loader = new GLTFLoader();
    loader.load(
      roomScanUrl,
      (loadedGltf) => {
        // Enable shadows recursively for all child meshes
        loadedGltf.scene.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            
            // Adjust material for better rendering of raw scans
            const mesh = child as THREE.Mesh;
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              mat.roughness = 0.8;
              mat.metalness = 0.1;
            }
          }
        });

        setGltf(loadedGltf.scene);
        setError(null);
      },
      undefined,
      (err) => {
        console.error('Failed to load room scan GLTF:', err);
        setError('Failed to load room scan model. Make sure it is a valid .glb or .gltf file.');
      }
    );
  }, [roomScanUrl]);

  if (error) {
    return null; // Silent fail, or log. UI handles display.
  }

  if (!gltf) return null;

  return (
    <primitive 
      object={gltf} 
      position={[0, 0, 0]} 
      rotation={[0, 0, 0]} 
      scale={[1, 1, 1]} 
    />
  );
}
