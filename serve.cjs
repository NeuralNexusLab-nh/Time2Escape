const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const server=http.createServer((req,res)=>{
 let file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 const mime={js:'text/javascript',css:'text/css',html:'text/html',png:'image/png',webmanifest:'application/manifest+json',svg:'image/svg+xml'}
 let type=mime[file.split('.').pop()]
 if(!type||!/^[\w.-]+$/.test(file)||!fs.existsSync(path.join(__dirname,file))){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'})
 fs.createReadStream(path.join(__dirname,file)).pipe(res)
})
let host='127.0.0.1'
server.on('error',err=>{
 if(err.code==='EADDRINUSE'&&host==='127.0.0.1'){
  host='::1'
  server.listen(8080,host)
 }else{console.error(err.message);process.exitCode=1}
})
server.on('listening',()=>{
 const url='http://'+(host==='::1'?'[::1]':host)+':8080/'
 console.log(url)
 if(process.argv.includes('--open')&&process.platform==='win32')require('node:child_process').spawn('explorer.exe',[url],{windowsHide:true})
})
server.listen(8080,host)

