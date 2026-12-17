#!/bin/bash
# Silent shots, compare pairs and stills for the pages.
cd "$(dirname "$0")/.."; M=site/docs/media; mkdir -p $M/shots $M/img
shot(){ ffmpeg -nostdin -v error -y -i "$1" -an -vf "scale=$3:-2:flags=lanczos" -c:v libx264 -preset slow -crf ${4:-27} -pix_fmt yuv420p -movflags +faststart $M/shots/$2.mp4; }
still(){ ffmpeg -nostdin -v error -y -ss $3 -i "$1" -frames:v 1 /tmp/wyaf_s.png; cwebp -quiet -q ${5:-80} -resize $4 0 /tmp/wyaf_s.png -o $M/img/$2.webp; }
i=1; for p in "E01_S21 1.2" "E02_S11 0.3" "E03_S09 1.5" "E04_S17 1.5" "E05_S20 0.5" "E06_S05 1.0" "E07_S09 1.0"; do set -- $p; still clips/$1.mp4 poster-$i $2 1280 80; i=$((i+1)); done
for p in E01_S02 E03_S19 E05_S08 E06_S18 E07_S21; do n=$(echo $p | tr A-Z a-z); shot clips/replaced/$p-take1.mp4 $n-first 800 27; shot clips/$p.mp4 $n-final 800 27; still clips/replaced/$p-take1.mp4 $n-first 4.8 800; still clips/$p.mp4 $n-final 4.8 800; done
du -ch $M/shots $M/img | tail -3
# round nodes: square crops of the same shots
node(){ ffmpeg -nostdin -v error -y -i "$1" -an -vf "crop=ih*$5:ih*$5:min(max(iw*$3-ih*$5/2\\,0)\\,iw-ih*$5):min(max(ih*$4-ih*$5/2\\,0)\\,ih-ih*$5),scale=420:420:flags=lanczos" -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart $M/shots/node-$2.mp4; }
node clips/E01_S21.mp4 1 .36 .62 .74; node clips/E02_S11.mp4 2 .5 .46 .8; node clips/E03_S09.mp4 3 .74 .42 .78; node clips/E04_S17.mp4 4 .64 .5 .74
node clips/E05_S20.mp4 5 .2 .46 .86; node clips/E06_S05.mp4 6 .52 .5 .98; node clips/E07_S09.mp4 7 .4 .36 .74
