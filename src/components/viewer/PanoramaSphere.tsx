'use client';

import { Suspense } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useEditorStore } from '@/store/editorStore';

export function PanoramaSphere() {
  const { project } = useEditorStore();
  const { panoramaUrl } = project;

  if (!panoramaUrl) return null;

  return (
    <Suspense fallback={null}>
      <SphereInner url={panoramaUrl} />
    </Suspense>
  );
}

function SphereInner({ url }: { url: string }) {
  const texture = useTexture(url);

  // Configure texture parameters
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;

  return (
    <mesh position={[0, 1.6, 0]}>
      <sphereGeometry args={[15, 64, 32]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}
