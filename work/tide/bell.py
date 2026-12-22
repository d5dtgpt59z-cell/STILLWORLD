from pathlib import Path
p=Path("actors.js")
s=p.read_text().replace('frame=offset+select(action*515,[10,11,12,13,12,11,10],[55,60,70,145,70,60,55])',"""frame=offset+select(action*515,[10,11,12,13,12,11,10],offset?[44,51,52,90,59,125,94]:[55,60,70,145,70,60,55])""")
p.write_text(s)
p=Path("production/pack-actors.cjs")
s=p.read_text().replace("83,82,81,80],ms:[55,60,70,145,70,60,55]","83,82,81,80],ms:[44,51,52,90,59,125,94]")
p.write_text(s)
p=Path("atmosphere.js")
s=p.read_text()
s=s[:s.index(" const bell=")]+""" const bell=new Path2D('M1175 141L1206 142L1206 146Q1227 151 1229 162L1232 193L1235 206L1235 245Q1226 252 1199 253L1199 266L1195 270L1195 283L1187 284L1187 270L1180 266L1180 252Q1144 253 1130 244L1134 231L1140 224L1145 215L1152 196L1157 161Q1160 151 1175 146Z');
 const cord=new Path2D('M1236 93L1245 88L1246 335L1252 344L1249 362L1256 387L1226 387L1233 363L1231 348L1236 341Z');
 const bellShade=new Path2D('M1173 143L1209 143L1209 145Q1231 150 1231 162L1237 200L1237 249Q1225 255 1202 255L1202 269L1197 275L1197 285L1185 285L1185 271L1178 268L1178 255Q1141 255 1128 245L1132 230L1139 221L1144 212L1150 194L1155 160Q1157 151 1173 145Z');
"""+s[s.index(' function halo'):]
s=s[:s.index('  if(k>=0')]+"""  // Rebuild the occluded wooden backing. The full clapper is part of
  // the articulated bell, the braided pull hangs in front on its own pin.
  if(k>=0&&k<1.8&&!s.reduced){
    c.save();c.clip(bellShade);
    c.drawImage(im.room,1204,265,31,45,1125,140,64,150);
    c.drawImage(im.room,1204,265,31,45,1189,140,53,150);
    c.fillStyle='#0d071581';c.fillRect(1120,140,122,150);
    c.restore();
    c.save();c.translate(1191,138);c.rotate(kick);c.translate(-1191,-138);
    overlay(c,im.room,bell,1123,138,113,149);
    // The original painting hides the far lip behind the rope.
    c.save();c.translate(2470,0);c.scale(-1,1);
    c.beginPath();c.moveTo(1235,202);c.lineTo(1226,221);c.lineTo(1220,243);c.lineTo(1235,246);
    c.closePath();c.clip();c.drawImage(im.room,1220,202,15,46,1220,202,15,46);c.restore();
    c.restore()
  }
  const ms=s.target==='bell'&&s.action>0?s.action*515:0;
  const pull=cl((ms-225)/102)*cl((515-ms)/98);
  if(ms>0||k<1.8){
    c.save();c.translate(0,round(16*pull));
    overlay(c,im.room,cord,1220,87,40,302);c.restore()
  }
  // Fingertip offsets in field pixels, timed to the overhead reach,
  // closed grip, downward stroke and release in the Venn atlas.
  const grab=cl((ms-42)/61)*cl((510-ms)/89),anchor=370+16*pull;
  const [hx,hy]=ms<147?[24,-51]:ms<237?[22,-55]:ms<296?[24,-51]:[26,-40];
  const gripX=1237+grab*((round(s.x)+hx)*1672/1152-1237);
  const gripY=max(anchor+5,406+grab*((round(s.y)+hy)*941/648-406));
"""+s[s.index("  c.save();c.lineJoin='round'"):]
p.write_text(s)
