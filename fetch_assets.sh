#!/usr/bin/env bash
set -e
mkdir -p public/assets
echo "Downloading sample models..."
curl -L -o public/assets/RobotExpressive.glb https://modelviewer.dev/shared-assets/models/RobotExpressive.glb
curl -L -o public/assets/Avocado.glb https://github.com/KhronosGroup/glTF-Sample-Models/raw/master/2.0/Avocado/glTF-Binary/Avocado.glb
echo "Done."
