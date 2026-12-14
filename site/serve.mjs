// Optional local preview. Only the files in the release are served.
import {createServer} from 'node:http';
import {readFileSync,createReadStream,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
process.chdir(root);
const books=JSON.parse(readFileSync('site/books.json','utf8'));
const files=new Set(['index.html', ...Object.values(books).map(b=>b[0])]);
const port=Number(process.env.PORT || 4178);
const server=createServer((req,res)=>{
  let path;
  try {
    path=decodeURIComponent(req.url.split('?')[0].slice(1))||'index.html';
  } catch { res.writeHead(400).end();return; }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return;}
  if(!files.has(path)){res.writeHead(404).end();return;}
  const size=statSync(path,{throwIfNoEntry:false})?.size;
  if(!size){res.writeHead(404).end();return;}
  const headers={
    'Content-Type':path==='index.html'?'text/html; charset=utf-8':'application/pdf',
    'Accept-Ranges':'bytes','Cache-Control':'no-cache','Referrer-Policy':'no-referrer',
    'X-Content-Type-Options':'nosniff'
  };
  let start=0,end=size-1;
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
  if(range){
    start=Number(range[1]);end=range[2]?Math.min(Number(range[2]),end):end;
    if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return;}
    headers['Content-Range']=`bytes ${start}-${end}/${size}`;
  }
  res.writeHead(range?206:200,{...headers,'Content-Length':end-start+1});
  if(req.method==='HEAD'){res.end();return;}
  const stream=createReadStream(path,{start,end});
  stream.on('error',()=>res.destroy());
  res.on('close',()=>stream.destroy());
  stream.pipe(res);
});
server.listen(port,'127.0.0.1',()=>console.log(`문해력 도감  http://127.0.0.1:${server.address().port}/`));
