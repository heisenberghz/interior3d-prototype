'use client';

import { useRef, useMemo } from 'react';
import { useEditorStore } from '@/store/editorStore';
import * as THREE from 'three';

export function FloorPlane() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { project } = useEditorStore();
  const { roomPhoto, roomScanUrl } = project;

  const floorBoundaries = roomPhoto?.boundaries.filter((b) => b.type === 'floor') || [];
  const hasFloorBoundaries = floorBoundaries.length > 0;

  const geometry = useMemo(() => {
    if (floorBoundaries.length === 0) {
      // Default floor if no boundaries drawn
      return new THREE.PlaneGeometry(6, 6);
    }

    // Create shape from boundary points
    const shape = new THREE.Shape();
    const boundary = floorBoundaries[0];
    const points = boundary.points;

    if (points.length < 3) return new THREE.PlaneGeometry(6, 6);

    shape.moveTo(
      (points[0].x - 0.5) * 6,
      (points[0].y - 0.5) * 6
    );

    for (let i = 1; i < points.length; i++) {
      shape.lineTo(
        (points[i].x - 0.5) * 6,
        (points[i].y - 0.5) * 6
      );
    }

    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, [floorBoundaries]);

  if (roomScanUrl && !hasFloorBoundaries) return null;

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow
    >
      <meshStandardMaterial
        color="#e8e4df"
        roughness={0.8}
        metalness={0.1}
      />
    </mesh>
  );
}
