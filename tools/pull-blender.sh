#!/usr/bin/env bash
# pull-blender.sh — after a render-blender.yml run finishes:
#   1. download every seg-blender-<scene>-<i> artifact into ./pulled/<scene>-blender/
#   2. verify each segment's frame count against the chunk plan (ffprobe)
#   3. concat -c copy in chunk order -> blender/<scene>/out/<scene>-merged.mp4
#   4. verify the merged total frame count
# Grade + audio mux are the usual VM steps afterwards.
# Usage: tools/pull-blender.sh <scene> <startFrame> <endFrame> <nChunks> [run-id]
set -euo pipefail
SCENE="${1:?usage: pull-blender.sh <scene> <start> <end> <nChunks> [run-id]}"
START="${2:?missing startFrame}"; END="${3:?missing endFrame}"; NCH="${4:?missing nChunks}"
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$REPO_ROOT"
RUN_ID="${5:-$(gh run list --workflow render-blender.yml --status completed --limit 1 --json databaseId --jq '.[0].databaseId')}"
echo "run: $RUN_ID"
PULLED="pulled/$SCENE-blender"
rm -rf "$PULLED"; mkdir -p "$PULLED" "blender/$SCENE/out"
gh run download "$RUN_ID" --pattern "seg-blender-$SCENE-*" --dir "$PULLED"
LIST="blender/$SCENE/out/concat.txt"; : > "$LIST"
TOTAL=$((END - START + 1)); PER=$(( (TOTAL + NCH - 1) / NCH ))
for ((i=0; i<NCH; i++)); do
  a=$((START + i*PER)); [ "$a" -gt "$END" ] && break
  b=$((a + PER - 1)); [ "$b" -gt "$END" ] && b=$END
  f="$PULLED/seg-blender-$SCENE-$i/seg-$i.mp4"
  [ -f "$f" ] || { echo "MISSING segment $i ($f)"; exit 1; }
  got=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$f" | head -n 1 | tr -d '[:space:]')
  want=$((b - a + 1))
  echo "chunk $i (frames $a-$b): $got / $want"
  [ "$got" = "$want" ] || { echo "FRAME COUNT MISMATCH on chunk $i"; exit 1; }
  echo "file '../../../$f'" >> "$LIST"
done
ffmpeg -y -v error -f concat -safe 0 -i "$LIST" -map 0:v:0 -c copy "blender/$SCENE/out/$SCENE-merged.mp4"
total_got=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "blender/$SCENE/out/$SCENE-merged.mp4" | head -n 1 | tr -d '[:space:]')
echo "merged: $total_got frames (expected $TOTAL)"
[ "$total_got" = "$TOTAL" ] && echo "OK — merged segment is frame-exact" || { echo "MERGED FRAME COUNT MISMATCH"; exit 1; }
