#!/usr/bin/env bash
# prep-blender.sh — stage one Blender scene for the render-blender.yml farm:
# copies a self-contained .blend (all data packed / procedural, no external
# texture paths) to blender/<scene>/scene.blend in this repo.
# Usage: tools/prep-blender.sh <scene-name> <path-to.blend>
set -euo pipefail
SCENE="${1:?usage: prep-blender.sh <scene-name> <path-to.blend>}"
BLEND="${2:?usage: prep-blender.sh <scene-name> <path-to.blend>}"
DST="$(cd "$(dirname "$0")/.." && pwd)/blender/$SCENE"
mkdir -p "$DST"
cp "$BLEND" "$DST/scene.blend"
echo "staged blender/$SCENE/scene.blend ($(du -h "$DST/scene.blend" | cut -f1)) from $BLEND"
echo "next: git add -A && git commit -m 'stage blender $SCENE' && git push"
echo "then: gh workflow run render-blender.yml -f scene=$SCENE -f start_frame=1 -f end_frame=<N> -f chunks=10"
