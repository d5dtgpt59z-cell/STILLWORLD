// Shared atlas contract. The origin is the midpoint on the ground, so
// silhouettes can extend into the margins without shifting planted feet.
(function(root){
 'use strict';
 const lengths={idle:24,brace:7,guard:12,block:6,attack:16,skill:16,
   tonic:14,hurt:9,fall:8,rise:9,win:10,cheer:12};
 const clips={};
 let count=0;
 for(const [name,n] of Object.entries(lengths)){
    clips[name]={first:count,n};count+=n;
 }
 const layout={width:192,height:176,x:96,y:158,columns:12,clips,count};
 if(typeof module!=='undefined'&&module.exports)module.exports=layout;
 else root.BattleCels=layout
})(globalThis);
