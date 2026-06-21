#!/bin/bash
# Download free 3D furniture models for Interior Studio
# Run this in your project root: bash download-models.sh

echo "Downloading free 3D furniture models..."
mkdir -p public/assets/models

# Google Poly/Archive alternatives - using direct CDN links where available
# These are placeholder URLs - you'll need to download actual models

echo ""
echo "=== MANUAL DOWNLOAD REQUIRED ==="
echo ""
echo "Visit these sites and download .glb files to public/assets/models/:"
echo ""
echo "1. Meshy.ai (free, CC0):"
echo "   https://www.meshy.ai/category/furniture-home"
echo ""
echo "2. Sketchfab (filter by CC0):"
echo "   https://sketchfab.com/3d-models/categories/furniture-home"
echo "   Search: 'CC0 chair', 'CC0 sofa', 'CC0 table'"
echo ""
echo "3. Furnimesh (4000+ free GLB):"
echo "   https://furnimesh.com/library/format/glb/"
echo ""
echo "4. AR Code (free GLB furniture):"
echo "   https://ar-code.com/blog/furniture-ar-codes-and-their-3d-models-in-glb-usdz-formats"
echo ""
echo "5. Sweet Home 3D (free OBJ, convert to GLB):"
echo "   https://www.sweethome3d.com/free-3d-models/"
echo ""
echo "Recommended models to download:"
echo "  - sofa-modern.glb"
echo "  - sectional.glb"
echo "  - chair-accent.glb"
echo "  - chair-dining.glb"
echo "  - table-coffee.glb"
echo "  - table-dining.glb"
echo "  - bed-queen.glb"
echo "  - lamp-floor.glb"
echo "  - lamp-table.glb"
echo "  - plant-potted.glb"
echo "  - rug-area.glb"
echo "  - shelf-books.glb"
echo "  - cabinet-tv.glb"
echo ""
echo "After downloading, update src/lib/assets.ts with correct paths."
echo ""
