# Interior Studio — Lightweight CAD

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Features

- Upload room photos
- Draw floor/wall boundaries on the photo
- Place furniture from asset library
- Move, rotate, scale objects with gizmo
- Before/After comparison slider
- Undo/Redo (Ctrl+Z / Ctrl+Shift+Z)
- Export scene as JSON

## Adding Real 3D Models

The app uses placeholder boxes for furniture. To add real models:

1. Download free .glb models from:
   - https://www.meshy.ai/category/furniture-home (free, CC0)
   - https://sketchfab.com (search "CC0 furniture")
   - https://furnimesh.com/library/format/glb/

2. Place them in `public/assets/models/`

3. Update `src/lib/assets.ts` with correct file paths

## Backend (Optional)

For AI features (auto-boundary detection, depth estimation):

```bash
cd api
pip install fastapi uvicorn python-multipart pillow
uvicorn main:app --reload
```

## Tech Stack

- Next.js 14 + React 18 + TypeScript
- React Three Fiber + Drei (3D rendering)
- Zustand (state management)
- Tailwind CSS (styling)
- FastAPI (backend skeleton)
