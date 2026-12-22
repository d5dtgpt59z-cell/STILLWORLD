const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require("fs");
(async()=>{const c=createCanvas(96*9,96*4),g=c.getContext('2d');let a=await loadImage("assets/vennField.png")
for(let [i,f] of [0,16,23,30,37,44,53,62,71].entries())for(let r=0;r<4;r++)g.drawImage(a,96*(f%16),96*(r*5+Math.floor(f/16)),96,96,i*96,r*96,96,96);fs.writeFileSync('../../work/trail/crop.png',c.toBuffer('image/png'));})()
