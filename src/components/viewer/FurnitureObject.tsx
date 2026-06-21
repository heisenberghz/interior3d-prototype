'use client';

import { useRef, useState, useEffect, useMemo } from 'react';
import { TransformControls, Box } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEditorStore } from '@/store/editorStore';
import { SceneObject } from '@/types';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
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

  const [model, setModel] = useState<THREE.Group | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Load the GLB model from modelUrl
  useEffect(() => {
    if (!object.modelUrl || object.modelUrl.startsWith('box://') || object.modelUrl === '') {
      setModel(null);
      setHasError(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setHasError(false);

    const loader = new GLTFLoader();
    loader.load(
      object.modelUrl,
      (gltf) => {
        // Enable shadows recursively
        gltf.scene.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;

            // Optional: apply color tint to mesh standard materials if specified
            const mesh = child as THREE.Mesh;
            if (mesh.material && object.color) {
              const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              materials.forEach((mat) => {
                if ('color' in mat) {
                  (mat as any).color.set(object.color);
                }
              });
            }
          }
        });

        setModel(gltf.scene);
        setHasError(false);
        setIsLoading(false);
      },
      undefined,
      (err) => {
        console.warn('Failed to load GLB model:', object.modelUrl, err);
        setHasError(true);
        setIsLoading(false);
      }
    );
  }, [object.modelUrl, object.color]);

  // Clone scene so multiple instances of the same model don't conflict
  const clonedScene = useMemo(() => {
    return model ? model.clone() : null;
  }, [model]);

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

  const renderModelOrBox = () => {
    if (clonedScene) {
      return <primitive object={clonedScene} />;
    }

    return (
      <Box args={[1, 1, 1]}>
        <meshStandardMaterial 
          color={boxColor} 
          transparent={isLoading}
          opacity={isLoading ? 0.6 : 1.0}
          wireframe={hasError}
        />
      </Box>
    );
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
          <group>{renderModelOrBox()}</group>
        </TransformControls>
      ) : (
        <group>{renderModelOrBox()}</group>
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
