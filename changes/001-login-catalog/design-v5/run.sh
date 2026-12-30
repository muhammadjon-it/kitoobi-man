# тақсим ба 3 қисми мустақил
python gen.py; L=(${@:-$(ls prev/*.html | sed 's#.*/##;s/.html//' | grep -v '^All')}); n=${#L[@]}; k=$(( (n+2)/3 ))
for i in 0 1 2; do a=("${L[@]:$((i*k)):$k}"); [ ${#a[@]} -gt 0 ] && node shots.mjs ${a[@]} & done; wait
