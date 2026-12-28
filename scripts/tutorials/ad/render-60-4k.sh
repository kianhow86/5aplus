#!/bin/sh
# Renders both 60-second ads in 4K. Run from the repo root: sh scripts/tutorials/ad/render-60-4k.sh
set -e
D=scripts/tutorials/ad; O=scripts/tutorials/out
node $D/render4k.js $D/b-be-heard-60.html 1080 1920 60 $O/ad-be-heard-60-4k.mp4
node $D/render4k.js $D/b-be-heard-60-169.html 1920 1080 60 $O/ad-be-heard-60-16x9-4k.mp4
