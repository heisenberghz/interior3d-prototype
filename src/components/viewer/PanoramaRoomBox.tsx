'use client';

import { useEffect, useState, useMemo } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { equirectangularToCubemap, CubemapFaces } from '@/utils/panoramaUtils';
import * as THREE from 'three';

export function PanoramaRoomBox() {
  const { project } = useEditorStore();
  const { panoramaUrl, panoramaDimensions } = project;
  const [cubemap, setCubemap] = useState<CubemapFaces | null>(null);

  const { width = 10, height = 4, depth = 10 } = panoramaDimensions || {};

  useEffect(() => {
    if (!panoramaUrl) {
      setCubemap(null);
      return;
    }

    equirectangularToCubemap(panoramaUrl, 1024)
      .then((faces) => {
        setCubemap(faces);
      })
      .catch((err) => {
        console.error('Failed to generate cubemap faces:', err);
      });
  }, [panoramaUrl]);

  if (!cubemap) return null;

  return (
    <group>
      {/* Floor (ny) */}
      <RoomPlane
        canvas={cubemap.ny}
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        args={[width, depth]}
        receiveShadow
      />
      {/* Ceiling (py) */}
      <RoomPlane
        canvas={cubemap.py}
        position={[0, height, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        args={[width, depth]}
      />
      {/* Right Wall (px) */}
      <RoomPlane
        canvas={cubemap.px}
        position={[width / 2, height / 2, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        args={[depth, height]}
        receiveShadow
      />
      {/* Left Wall (nx) */}
      <RoomPlane
        canvas={cubemap.nx}
        position={[-width / 2, height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        args={[depth, height]}
        receiveShadow
      />
      {/* Back Wall (nz) */}
      <RoomPlane
        canvas={cubemap.nz}
        position={[0, height / 2, -depth / 2]}
        rotation={[0, 0, 0]}
        args={[width, height]}
        receiveShadow
      />
      {/* Front Wall (pz) */}
      <RoomPlane
        canvas={cubemap.pz}
        position={[0, height / 2, depth / 2]}
        rotation={[0, Math.PI, 0]}
        args={[width, height]}
        receiveShadow
      />
    </group>
  );
}

interface RoomPlaneProps {
  canvas: HTMLCanvasElement;
  position: [number, number, number];
  rotation: [number, number, number];
  args: [number, number];
  receiveShadow?: boolean;
}

function RoomPlane({ canvas, position, rotation, args, receiveShadow = false }: RoomPlaneProps) {
  const texture = useMemo(() => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    return tex;
  }, [canvas]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <mesh position={position} rotation={rotation} receiveShadow={receiveShadow}>
      <planeGeometry args={args} />
      <meshStandardMaterial 
        map={texture} 
        roughness={0.9} 
        metalness={0.1}
        side={THREE.DoubleSide} // Support double sided to avoid any backface culling issues when navigation goes slightly out of bounds
      />
    </mesh>
  );
}
