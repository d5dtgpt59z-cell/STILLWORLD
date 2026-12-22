const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
 const p=await browser.newPage();p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,150))});
 await p.route('**/STILLWORLD-First-Light.html',r=>r.fulfill({path:'launch.html',contentType:'text/html; charset=utf-8'}))
 await p.route('**/STILLWORLD-First-Light.zip',r=>r.fulfill({path:'public.zip',contentType:'application/zip'}))
 await p.goto('http://127.0.0.1:18763/STILLWORLD-First-Light.html');await p.waitForFunction(()=>window.sliceReady,null,{timeout:13000});console.log('ready',await p.title())
}finally{await browser.close()}})()
