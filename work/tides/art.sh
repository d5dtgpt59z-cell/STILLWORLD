set -e
a=public/stillworld
function export_plate(){
 cwebp -quiet -q 88 "$1" -o "$a/$2.webp"
}
export_plate Flight.png ascent
export_plate Battle.png giant
export_plate Harbor.png harbor
for i in key Hush Last-Train Party Six Wings;do export_plate ../ad/$i.png print-$i; done
export_plate ../box/painting.png oldroad
for i in engine frontline allclear;do export_plate ../severance/art/$i.png war-$i; done
for i in summon starIron crownDeep rail vault sky engine; do export_plate qa/final/depths/$i.jpg play-$i;done
export_plate qa/final/towns/rebuilt-bay.jpg netloft
export_plate ../brass/qa/road.png postroad
