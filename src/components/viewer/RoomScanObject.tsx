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

  if (error || roomScanUrl === 'simulated-room') {
    return <ProceduralRoom />;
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

function ProceduralRoom() {
  return (
    <group>
      {/* Procedural Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#d4c5b5" roughness={0.75} metalness={0.1} />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, 2, -5]} castShadow receiveShadow>
        <boxGeometry args={[10, 4, 0.2]} />
        <meshStandardMaterial color="#f0ede9" roughness={0.9} />
      </mesh>

      {/* Left Wall */}
      <mesh position={[-5, 2, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[10, 4, 0.2]} />
        <meshStandardMaterial color="#ebe7e0" roughness={0.9} />
      </mesh>

      {/* Right Wall */}
      <mesh position={[5, 2, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[10, 4, 0.2]} />
        <meshStandardMaterial color="#ebe7e0" roughness={0.9} />
      </mesh>

      {/* Baseboards */}
      <mesh position={[0, 0.1, -4.9]} castShadow>
        <boxGeometry args={[10, 0.2, 0.1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>
      <mesh position={[-4.9, 0.1, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[10, 0.2, 0.1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>
      <mesh position={[4.9, 0.1, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[10, 0.2, 0.1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>
    </group>
  );
}
