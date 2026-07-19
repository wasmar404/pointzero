#!/bin/sh
# data/ is a mounted volume that starts empty. Seed it once, then never again —
# content the client edits through the CMS must survive every redeploy.
set -e

if [ ! -f /app/data/content.json ]; then
  echo "data/ is empty — seeding from the image"
  cp -r /app/seed-data/. /app/data/
else
  echo "data/ already populated — leaving live content untouched"
fi

# Uploads directory may not exist on an older volume.
mkdir -p /app/data/uploads

exec "$@"
