const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
http.createServer((req,res)=>{
 let file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 const mime={js:'text/javascript',css:'text/css',html:'text/html',png:'image/png',webmanifest:'application/manifest+json',svg:'image/svg+xml'}
 let type=mime[file.split('.').pop()]
 if(!type||!/^[\w.-]+$/.test(file)||!fs.existsSync(path.join(__dirname,file))){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'})
 fs.createReadStream(path.join(__dirname,file)).pipe(res)
}).listen(49182,'127.0.0.1',()=>console.log('http://127.0.0.1:49182/'))

