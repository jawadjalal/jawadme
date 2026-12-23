#!/bin/sh
# Draws every wallpaper file at full size. About five minutes on four cores. Usage: sh final.sh <outdir>
cd "$(dirname "$0")"; O=$1; mkdir -p "$O"
for v in wide tall; do w=2880; p=1; [ $v = tall ] && w=1290 && p=99
  for l in day night; do n=0; [ $l = night ] && n=1
    python scene.py $O/$v-$l.npz --view $v --w $w --samples 24 --light $l && python pen.py $O/$v-$l.npz $O/$v-$l.png --night $n --path $p; rm -f $O/$v-$l.npz
  done; done
python clouds.py $O 2
