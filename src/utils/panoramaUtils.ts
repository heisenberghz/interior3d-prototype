/**
 * Panorama Utilities
 * Converts an equirectangular 360° panorama image into 6 separate cubemap face textures.
 */

export interface CubemapFaces {
  px: HTMLCanvasElement; // Positive X (Right)
  nx: HTMLCanvasElement; // Negative X (Left)
  py: HTMLCanvasElement; // Positive Y (Top)
  ny: HTMLCanvasElement; // Negative Y (Bottom)
  pz: HTMLCanvasElement; // Positive Z (Back)
  nz: HTMLCanvasElement; // Negative Z (Front)
}

/**
 * Converts an equirectangular image to 6 cubemap face canvases.
 * Runs entirely client-side using Canvas 2D image data.
 */
export async function equirectangularToCubemap(
  imageSrc: string,
  faceSize: number = 512
): Promise<CubemapFaces> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        // Create source canvas to read pixels
        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = img.width;
        srcCanvas.height = img.height;
        const srcCtx = srcCanvas.getContext('2d');
        if (!srcCtx) throw new Error('Could not get 2D context for source canvas');
        
        srcCtx.drawImage(img, 0, 0);
        const srcData = srcCtx.getImageData(0, 0, img.width, img.height);
        
        const faces: Partial<CubemapFaces> = {};
        const faceNames: (keyof CubemapFaces)[] = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];
        
        for (const face of faceNames) {
          const destCanvas = document.createElement('canvas');
          destCanvas.width = faceSize;
          destCanvas.height = faceSize;
          const destCtx = destCanvas.getContext('2d');
          if (!destCtx) throw new Error(`Could not get 2D context for ${face} canvas`);
          
          const destData = destCtx.createImageData(faceSize, faceSize);
          
          // Generate pixels for the face
          for (let y = 0; y < faceSize; y++) {
            for (let x = 0; x < faceSize; x++) {
              // Normalize coordinates to [-1, 1]
              const u = (x / (faceSize - 1)) * 2 - 1;
              const v = (y / (faceSize - 1)) * 2 - 1;
              
              let rx = 0, ry = 0, rz = 0;
              
              // Raycast from center to face plane
              switch (face) {
                case 'px': // Right
                  rx = 1;
                  ry = -v;
                  rz = -u;
                  break;
                case 'nx': // Left
                  rx = -1;
                  ry = -v;
                  rz = u;
                  break;
                case 'py': // Top
                  rx = u;
                  ry = 1;
                  rz = v;
                  break;
                case 'ny': // Bottom
                  rx = u;
                  ry = -1;
                  rz = -v;
                  break;
                case 'pz': // Back
                  rx = u;
                  ry = -v;
                  rz = 1;
                  break;
                case 'nz': // Front
                  rx = -u;
                  ry = -v;
                  rz = -1;
                  break;
              }
              
              // Convert 3D direction vector to spherical coordinates
              const r = Math.sqrt(rx * rx + ry * ry + rz * rz);
              const theta = Math.atan2(rz, rx); // Longitude: [-PI, PI]
              const phi = Math.acos(ry / r);    // Latitude: [0, PI]
              
              // Map spherical coordinates to source image coordinate space [0, 1]
              // Longitude theta maps from [-PI, PI] to [0, 1]
              const sX = (theta + Math.PI) / (2 * Math.PI);
              // Latitude phi maps from [0, PI] to [0, 1]
              const sY = phi / Math.PI;
              
              // Map to pixel index in source image
              const srcX = Math.min(Math.floor(sX * img.width), img.width - 1);
              const srcY = Math.min(Math.floor(sY * img.height), img.height - 1);
              
              const srcIndex = (srcY * img.width + srcX) * 4;
              const destIndex = (y * faceSize + x) * 4;
              
              destData.data[destIndex] = srcData.data[srcIndex];         // R
              destData.data[destIndex + 1] = srcData.data[srcIndex + 1]; // G
              destData.data[destIndex + 2] = srcData.data[srcIndex + 2]; // B
              destData.data[destIndex + 3] = srcData.data[srcIndex + 3]; // A
            }
          }
          
          destCtx.putImageData(destData, 0, 0);
          faces[face] = destCanvas;
        }
        
        resolve(faces as CubemapFaces);
      } catch (err) {
        reject(err);
      }
    };
    
    img.onerror = (e) => {
      reject(new Error('Failed to load image: ' + imageSrc));
    };
    
    img.src = imageSrc;
  });
}
