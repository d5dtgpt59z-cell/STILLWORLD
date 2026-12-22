const fs=require('fs'),path=require("path");
const folder='../../../outputs/STILLWORLD-First-Light/theater/friends/';
const a=folder+'assemble.cjs', b=folder+'layers.js';
let s=fs.readFileSync(a,'utf8');
s=s.replace('Q84 144 97 174 Q70 158 54 183Z','Q82 155 89 179 L80 181 L57 175Z')
 .replace("M44 182 C71 176 116 196 151 129 Q134 181 176 208 Q144 196 132 182 Q100 212 83 198 Q54 204 57 231 L37 229Z","M44 182 L77 182 C105 177 127 185 151 129 Q134 181 176 208 Q144 196 132 182 Q100 212 87 199 Q48 206 81 245 L36 245Z")
 .replace("[37,124,142,108]","[37,124,142,124]")
 .replace("M51 244 Q71 231 113 233 Q155 224 157 204 Q168 232 126 247 Q72 276 109 315 L52 310Z","M51 240 Q62 249 79 246 Q100 233 120 233 Q155 224 157 204 Q168 232 126 247 Q95 254 88 277 L85 308 L50 310Z")
 .replace("x<99?null:undefined", "x<94?null:undefined")
 .replace("return [Math.min(302,x-9),y]","return [Math.min(297,x-12),y]")
 .replace("M0 163 L62 166 L68 204 L71 220 Q39 218 33 249 L0 249Z","M0 163 L62 166 L68 204 L71 220 Q40 213 34 240 L32 244 L19 248 L0 249Z")
 .replace("return [x<106?100:117,y<163?150:174]", "return [100,150]")
 .replace("const eyes='M176 154 Q179 134 188 133", "const eyes='M176 154 Q178 129 188 129")
 .replace("L289 193 L244 193", "L289 193 L248 193")
 .replace("Q217 176 232 175 Q243 175 254 180", "Q217 174 232 173 Q246 173 254 180")
 .replace("L239 237","L239 237")
 .replace("M188 222 Q197 218", "M186 222 Q197 218")
fs.writeFileSync(a,s);
s=fs.readFileSync(b,'utf8');
s=s.replace("[[0,387],[9,379,'ease'],[n,388,'ease']]","[[0,400],[9,393,'ease'],[n,400,'ease']]").replace("lock('wisp',259,145,317,174,3.1,1)","lock('wisp',259,145,317,174,2.3,1)")
 .replace("rotation:[[0,-1.4],[19,.4,'ease'],[n,.15,'ease']]", "rotation:[[0,-1.4],[Math.min(19,n-1),.4,'ease'],[n,.15,'ease']]")
fs.writeFileSync(b,s);
