#!/bin/bash
# Web copies of the films (720p, about 2 Mbit/s) and the short silent shots the pages use.
cd "$(dirname "$0")/.." ; M=site/docs/media; mkdir -p $M/films $M/shots $M/img
for v in E01 E02 E03 E04 E05 E06 E07 TR; do for l in he en; do s=exports/$v.mp4; [ $l = he ] && s=exports/${v}_he.mp4
  o=$M/films/$(echo $v | tr A-Z a-z)-$l.mp4; [ -s "$o" ] || { ffmpeg -nostdin -v error -y -i "$s" -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -crf 25 -maxrate 2200k -bufsize 4400k -pix_fmt yuv420p -g 96 -c:a aac -b:a 128k -movflags +faststart "$o.tmp.mp4" && mv "$o.tmp.mp4" "$o"; }; echo "$o $(stat -f %z "$o")"; done; done
echo ENCODED
