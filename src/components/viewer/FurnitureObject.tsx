'use client';

import { useRef, useState } from 'react';
import { TransformControls, Box } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEditorStore } from '@/store/editorStore';
import { SceneObject } from '@/types';
import * as THREE from 'three';

interface FurnitureObjectProps {
  object: SceneObject;
}

export function FurnitureObject({ object }: FurnitureObjectProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { project, selectObject, updateObject } = useEditorStore();
  const isSelected = project.selectedObjectId === object.id;
  const { camera } = useThree();

  // Create a simple colored box as placeholder for real models
  const boxColor = object.color || '#cccccc';

  const handleTransformChange = () => {
    if (!groupRef.current) return;

    const pos = groupRef.current.position;
    const rot = groupRef.current.rotation;
    const scl = groupRef.current.scale;

    updateObject(object.id, {
      position: { x: pos.x, y: pos.y, z: pos.z },
      rotation: { x: rot.x, y: rot.y, z: rot.z },
      scale: { x: scl.x, y: scl.y, z: scl.z },
    });
  };

  const snapToFloor = () => {
    if (!groupRef.current) return;
    if (groupRef.current.position.y < 0.1) {
      groupRef.current.position.y = 0;
      handleTransformChange();
    }
  };

  if (!object.visible) return null;

  return (
    <group
      ref={groupRef}
      position={[object.position.x, object.position.y, object.position.z]}
      rotation={[object.rotation.x, object.rotation.y, object.rotation.z]}
      scale={[object.scale.x, object.scale.y, object.scale.z]}
      onClick={(e) => {
        e.stopPropagation();
        if (!object.locked) selectObject(object.id);
      }}
    >
      {isSelected && !object.locked ? (
        <TransformControls
          mode="translate"
          onMouseDown={() => setIsDragging(true)}
          onMouseUp={() => {
            setIsDragging(false);
            snapToFloor();
            handleTransformChange();
          }}
          onChange={handleTransformChange}
          showX={true}
          showY={true}
          showZ={true}
        >
          <group>
            <Box args={[1, 1, 1]}>
              <meshStandardMaterial color={boxColor} />
            </Box>
          </group>
        </TransformControls>
      ) : (
        <group>
          <Box args={[1, 1, 1]}>
            <meshStandardMaterial color={boxColor} />
          </Box>
        </group>
      )}

      {/* Selection ring */}
      {isSelected && !isDragging && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.7, 0.8, 32]} />
          <meshBasicMaterial color="#0ea5e9" transparent opacity={0.6} />
        </mesh>
      )}
    </group>
  );
}
