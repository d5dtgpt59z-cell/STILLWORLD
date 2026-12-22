const fs=require('fs'),path=require('path'),http=require('http');
const base=path.resolve('preview');
http.createServer((req,res)=>{
 let f=path.resolve(base,'.'+new URL(req.url,'http://localhost').pathname);
 if(f===base+'/stillworld')f+='/index.html';
 if(!f.startsWith(base+'/stillworld/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 let s=fs.statSync(f).size,range=req.headers.range,match=range?.match(/bytes=(\d+)-(\d*)/);
 let start=match?+match[1]:0,end=Math.min(s-1,match&&match[2]?+match[2]:s-1);
 res.setHeader('Content-Type',({'.mp4':'video/mp4','.js':'application/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg'})[path.extname(f)]||'application/octet-stream');
 res.setHeader('Accept-Ranges','bytes');res.setHeader('Content-Length',end-start+1);
 if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+s);
 res.writeHead(range?206:200);fs.createReadStream(f,{start,end}).pipe(res)
}).listen(19687,'127.0.0.1');
