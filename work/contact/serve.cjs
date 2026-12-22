const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../../outputs')
http.createServer((req,res)=>{
 let file=req.url.split('?')[0].slice(1)||'index.html'
 if(!/^(index\.html|STILLWORLD-Back-Cover[-\w]*\.jpg|STILLWORLD-First-Light\.(html|zip)|stillworld\/[\w-]+\.(css|js|png|webp|mp3|mp4|vtt))$/.test(file)||!fs.existsSync(path.join(root,file))){res.writeHead(404);return res.end()}
 if(file==='STILLWORLD-First-Light.html'){res.writeHead(302,{location:'http://127.0.0.1:18761/STILLWORLD'});return res.end()}
 let full=path.join(root,file),len=fs.statSync(full).size,range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/),start=range?+range[1]:0,end=range&&range[2]?Math.min(+range[2],len-1):len-1
 if(start>end){res.writeHead(416);return res.end()}
 if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+len)
 res.writeHead(range?206:200,{'Cache-Control':'no-cache','Content-Length':end-start+1,'Accept-Ranges':'bytes','Content-Type':{html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript; charset=utf-8',webp:'image/webp',mp4:'video/mp4',vtt:'text/vtt',mp3:'audio/mpeg',png:'image/png',jpg:'image/jpeg',zip:'application/zip'}[file.split('.').pop()]})
 if(req.method==='HEAD')return res.end()
 const stream=fs.createReadStream(full,{start,end});stream.pipe(res);res.on('close',()=>stream.destroy())
}).listen(18763,'127.0.0.1')
