#!/bin/sh
# Renders both 30-second ads in 4K. Run from the repo root: sh scripts/tutorials/ad/render-30-4k.sh
set -e
D=scripts/tutorials/ad; O=scripts/tutorials/out
node $D/render4k.js $D/b-be-heard-motion.html 1080 1920 30 $O/ad-be-heard-30-4k.mp4
node $D/render4k.js $D/b-be-heard-motion-169.html 1920 1080 30 $O/ad-be-heard-30-16x9-4k.mp4
