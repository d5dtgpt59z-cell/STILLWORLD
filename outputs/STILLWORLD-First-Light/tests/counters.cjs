// Test the in-game camera and draw order, including both sides of a desk.
// No browser shell or native drawing libraries needed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const env={};env.window=env;const read=f=>fs.readFileSync(path.join(__dirname,'..',f));
for(const name of ['places','inside'])vm.runInNewContext(read('grove/'+name+'.js').toString(),env);
const {GrovePlaces,IndoorView}=env.window;
function image(key){
 const f=read('assets/'+key+'.png');
 return {key,width:f.readUInt32BE(16),height:f.readUInt32BE(20)}
}
const keepers=image('keepers'),rows=[];
assert.deepEqual([keepers.width,keepers.height],[32*64,4*96]);
for(const [id,room] of Object.entries(GrovePlaces)){
 if(!room.desk)continue;
 const [index,x,y,size]=room.desk;
 const [,px,py]=room.stops[0],im={keepers,[room.art]:image(room.art)};
 const shapes=[];
 const c={drawImage:(...call)=>shapes.push(call),save(){},restore(){},fillRect(){},
   createRadialGradient(){return {addColorStop(){}}}};
 // Every cel is drawn first. The foreground is copied from this room at
 // the exact coordinates of the countertop, preserving its front panel.
 for(let i=0;i<32;i++){
    shapes.length=0;IndoorView.draw(c,im,room,i/8);
    const [staff,desk]=shapes;
    assert.equal(staff[0],keepers);assert.equal(staff[1],64*i);
    assert.equal(staff[2],index*96);assert.equal(desk[0],im[room.art]);
    assert.equal(desk[2],y);assert.equal(desk[6],y);assert.deepEqual(desk.slice(1,5),desk.slice(5));
    assert.equal(staff[6]+staff[8],y+desk[8]);
    assert(Math.abs(y-staff[6]-56*size)<=1);
 }
 for(const zoom of [0,1,2]){
   const camera=IndoorView.camera(room,im,{x:px,y:py},zoom,false);
   const {z}=camera;
   const top=Math.round((y-48*size)*z-camera.y);
   const foot=Math.round(py*z-camera.y);
   const deskX=Math.round(x*z-camera.x);
   assert(top>45 && foot<420 && Math.abs(deskX-480)<40,id+' staff or player clipped at '+zoom);
   assert(Math.abs(size-room.scale)/size<.1);
   const playerHeight=Math.round(room.scale*z*80);
   rows.push({id,zoom,playerHeight,top,foot,deskX})
 }
}
assert.equal(rows.length,12);
console.log(JSON.stringify({frames:128,views:rows},null,2));
