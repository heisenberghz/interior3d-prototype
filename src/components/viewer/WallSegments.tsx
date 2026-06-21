'use client';

import { useRef, useMemo } from 'react';
import { useEditorStore } from '@/store/editorStore';
import * as THREE from 'three';

export function WallSegments() {
  const { project } = useEditorStore();
  const { roomPhoto } = project;

  const walls = useMemo(() => {
    const wallBoundaries = roomPhoto?.boundaries.filter((b) => b.type === 'wall') || [];
    const wallMeshes: { geometry: THREE.BufferGeometry; position: [number, number, number] }[] = [];

    wallBoundaries.forEach((boundary) => {
      const points = boundary.points;
      if (points.length < 2) return;

      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];

        const x1 = (p1.x - 0.5) * 6;
        const z1 = (p1.y - 0.5) * 6;
        const x2 = (p2.x - 0.5) * 6;
        const z2 = (p2.y - 0.5) * 6;

        const dx = x2 - x1;
        const dz = z2 - z1;
        const length = Math.sqrt(dx * dx + dz * dz);
        const angle = Math.atan2(dz, dx);

        const geometry = new THREE.BoxGeometry(length, 2.8, 0.15);
        const midX = (x1 + x2) / 2;
        const midZ = (z1 + z2) / 2;

        wallMeshes.push({
          geometry,
          position: [midX, 1.4, midZ],
        });
      }
    });

    return wallMeshes;
  }, [roomPhoto?.boundaries]);

  return (
    <group>
      {walls.map((wall, index) => (
        <mesh
          key={index}
          geometry={wall.geometry}
          position={wall.position}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#f5f5f0"
            roughness={0.9}
            metalness={0.05}
          />
        </mesh>
      ))}
    </group>
  );
}
