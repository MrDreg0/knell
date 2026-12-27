import http from 'node:http'
import {readFile} from 'node:fs/promises'
const port=Number(process.argv[2]||4189)
const game=new URL('../release/index.html',import.meta.url)
const server=http.createServer(async(req,res)=>{
 if(!['/','/index.html'].includes(req.url.split('?')[0]))return res.writeHead(404).end()
 const file=await readFile(game)
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':file.length})
 res.end(file)
})
server.listen(port,'127.0.0.1',()=>console.log('KNELL · http://127.0.0.1:'+server.address().port+'/'))

