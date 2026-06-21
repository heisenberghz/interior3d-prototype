'use client';

import { useThree } from '@react-three/fiber';
import { useEditorStore } from '@/store/editorStore';
import { RoomPhotoPlane } from './RoomPhotoPlane';
import { FloorPlane } from './FloorPlane';
import { WallSegments } from './WallSegments';
import { FurnitureObject } from './FurnitureObject';
import { RoomScanObject } from './RoomScanObject';

export function SceneContent() {
  const { project } = useEditorStore();
  const { objects, viewMode, roomPhoto } = project;
  const { camera } = useThree();

  // In photo mode, position camera to match original photo
  if (viewMode === 'photo' && roomPhoto) {
    camera.position.set(
      roomPhoto.cameraPosition.x,
      roomPhoto.cameraPosition.y,
      roomPhoto.cameraPosition.z
    );
  }

  return (
    <>
      {/* Room photo as background plane */}
      {viewMode !== 'photo' && <RoomPhotoPlane />}

      {/* 3D Room Scan model */}
      <RoomScanObject />

      {/* Procedural room geometry */}
      <FloorPlane />
      <WallSegments />

      {/* Placed furniture objects */}
      {objects.map((obj) => (
        <FurnitureObject key={obj.id} object={obj} />
      ))}

      {/* Invisible floor plane for raycasting */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          useEditorStore.getState().selectObject(null);
        }}
      >
        <planeGeometry args={[50, 50]} />
        <meshBasicMaterial />
      </mesh>
    </>
  );
}
