'use client';

import { useThree } from '@react-three/fiber';
import { useEditorStore } from '@/store/editorStore';
import { RoomPhotoPlane } from './RoomPhotoPlane';
import { FloorPlane } from './FloorPlane';
import { WallSegments } from './WallSegments';
import { FurnitureObject } from './FurnitureObject';
import { RoomScanObject } from './RoomScanObject';
import { PanoramaSphere } from './PanoramaSphere';
import { PanoramaRoomBox } from './PanoramaRoomBox';

export function SceneContent() {
  const { project } = useEditorStore();
  const { objects, viewMode, roomPhoto, panoramaUrl, panoramaMode } = project;
  const { camera } = useThree();

  // In photo mode, position camera to match original photo
  if (viewMode === 'photo' && roomPhoto) {
    camera.position.set(
      roomPhoto.cameraPosition.x,
      roomPhoto.cameraPosition.y,
      roomPhoto.cameraPosition.z
    );
  }

  // In panorama mode, reset camera to center for proper 360 rotation
  if (viewMode === 'panorama' && panoramaMode === 'sphere') {
    camera.position.set(0, 1.6, 0.1); // Camera at center, slightly offset to avoid OrbitControls division-by-zero
  }

  const isPanoramaActive = viewMode === 'panorama' && !!panoramaUrl;

  return (
    <>
      {/* Room photo as background plane */}
      {viewMode !== 'photo' && !isPanoramaActive && <RoomPhotoPlane />}

      {/* 3D Room Scan model */}
      {!isPanoramaActive && <RoomScanObject />}

      {/* Procedural room geometry */}
      {!isPanoramaActive && <FloorPlane />}
      {!isPanoramaActive && <WallSegments />}

      {/* Panorama elements */}
      {isPanoramaActive && panoramaMode === 'sphere' && <PanoramaSphere />}
      {isPanoramaActive && panoramaMode === 'room_box' && <PanoramaRoomBox />}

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
