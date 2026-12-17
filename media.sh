#!/bin/bash
# Silent shots, compare pairs and stills for the pages.
cd "$(dirname "$0")/.."; M=site/docs/media; mkdir -p $M/shots $M/img
shot(){ ffmpeg -nostdin -v error -y -i "$1" -an -vf "scale=$3:-2:flags=lanczos" -c:v libx264 -preset slow -crf ${4:-27} -pix_fmt yuv420p -movflags +faststart $M/shots/$2.mp4; }
still(){ ffmpeg -nostdin -v error -y -ss $3 -i "$1" -frames:v 1 /tmp/wyaf_s.png; cwebp -quiet -q ${5:-80} -resize $4 0 /tmp/wyaf_s.png -o $M/img/$2.webp; }
i=1; for p in "E01_S21 1.2" "E02_S11 0.3" "E03_S09 1.5" "E04_S17 1.5" "E05_S20 0.5" "E06_S05 1.0" "E07_S09 1.0"; do set -- $p; shot clips/$1.mp4 world-$i 1280 28; still clips/$1.mp4 world-$i 0.02 1280 78; still clips/$1.mp4 thumb-$i $2 480 76; still clips/$1.mp4 poster-$i $2 1280 80; i=$((i+1)); done
for p in E01_S02 E03_S19 E05_S08 E06_S18 E07_S21; do n=$(echo $p | tr A-Z a-z); shot clips/replaced/$p-take1.mp4 $n-first 800 27; shot clips/$p.mp4 $n-final 800 27; still clips/replaced/$p-take1.mp4 $n-first 4.8 800; still clips/$p.mp4 $n-final 4.8 800; done
du -ch $M/shots $M/img | tail -3
