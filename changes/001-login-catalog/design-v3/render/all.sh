export LIM=1500 OUT=v3/o/
B=$(for k in alifbo zabon math art music road alg phys chem bio hist astro ghul rubai; do printf "b-$k+"; done)
node v3/r.mjs 5771 hero,2160,1260,20 heroP,860,1720,18 "${B%+},480,600,30"
node v3/r.mjs 5771 night,2160,1100,20 start,860,1860,20 side,1000,1400,18 mac0+mac1+mac2+mac3+mac4,900,720,18
OUT=v3/f/ node v3/r.mjs 5771 $(seq -s+ 0 39 | sed 's/\([0-9]\+\)/o\1/g'),968,704,14
echo DONE
