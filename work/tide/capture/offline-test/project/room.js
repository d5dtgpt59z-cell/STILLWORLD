(async () => {
  const dims={};
  await Promise.all(Object.keys(window.TidePacked).map(async path=>{
    const img=new Image(); img.src=window.TidePacked?.[path]??path;
    await img.decode();
    dims[path]=[img.width,img.height];
    if(path==='assets/room.png') document.querySelector('#view').getContext('2d').drawImage(img,0,0);
  }));
  window.testDimensions=dims;
  window.tideReady=true;
})();
