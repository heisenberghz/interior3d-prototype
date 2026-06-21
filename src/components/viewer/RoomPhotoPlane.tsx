'use client';

import { useRef, useMemo, useState, useEffect } from 'react';
import { useEditorStore } from '@/store/editorStore';
import * as THREE from 'three';

export function RoomPhotoPlane() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { project } = useEditorStore();
  const { roomPhoto } = project;
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  // useMemo MUST be before any conditional returns
  const geometry = useMemo(() => {
    if (!roomPhoto) return new THREE.PlaneGeometry(5, 3.75);
    const aspect = roomPhoto.width / roomPhoto.height;
    const width = 8; // Wider to fill more view
    const height = width / aspect;
    return new THREE.PlaneGeometry(width, height);
  }, [roomPhoto?.width, roomPhoto?.height]);

  useEffect(() => {
    if (!roomPhoto) {
      setTexture(null);
      return;
    }

    const loader = new THREE.TextureLoader();
    const loadedTexture = loader.load(
      roomPhoto.url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
      },
      undefined,
      (error) => {
        console.warn('Failed to load room photo texture:', error);
        setTexture(null);
      }
    );

    return () => {
      if (loadedTexture) loadedTexture.dispose();
    };
  }, [roomPhoto?.url]);

  // Conditional return AFTER all hooks
  if (!roomPhoto || !texture) return null;

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={[0, 2, -6]} // Further back, higher up
      rotation={[0, 0, 0]}
    >
      <meshBasicMaterial 
        map={texture} 
        side={THREE.DoubleSide}
        transparent={false}
      />
    </mesh>
  );
}
