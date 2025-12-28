#!/bin/bash

# Sync script to copy shared API core files to projects
# Usage: ./scripts/sync-api.sh [project1] [project2] ...
# If no projects specified, syncs to all projects in parent directory

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SHARED_API_DIR="$SCRIPT_DIR/../api/core"
PROJECTS_DIR="$(dirname "$SCRIPT_DIR")"

# Default projects if none specified
if [ $# -eq 0 ]; then
    PROJECTS=("$PROJECTS_DIR/soulatlas" "$PROJECTS_DIR/sunegale")
else
    PROJECTS=("$@")
fi

echo "🔄 Syncing shared API files..."
echo ""

for project in "${PROJECTS[@]}"; do
    if [ ! -d "$project" ]; then
        echo "⚠️  Skipping $project (directory not found)"
        continue
    fi

    project_api_dir="$project/api"
    
    if [ ! -d "$project_api_dir" ]; then
        echo "⚠️  Skipping $project (api/ directory not found)"
        continue
    fi

    echo "📦 Syncing to $(basename "$project")..."
    
    # Copy core files
    cp "$SHARED_API_DIR/images.php" "$project_api_dir/images.php"
    cp "$SHARED_API_DIR/submit-form.php" "$project_api_dir/submit-form.php"
    cp "$SHARED_API_DIR/index.php" "$project_api_dir/index.php"
    cp "$SHARED_API_DIR/helpers.php" "$project_api_dir/helpers.php" 2>/dev/null || true
    
    echo "  ✓ Synced core API files"
    echo ""
done

echo "✅ Sync complete!"

