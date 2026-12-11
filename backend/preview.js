// Dependency-free local preview. The required production-style adapter is Express (server.js).
import http from 'node:http';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createApi,errorResponse } from './api.js';
import { RequestError } from './tasks.js';
const root=fileURLToPath(new URL('../public/',import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp'};
async function readJson(req){
  const chunks=[]; let length=0;
  for await(const chunk of req){length+=chunk.length;if(length>32768)throw new RequestError(413,'Request too large.');chunks.push(chunk);}
  try{return JSON.parse(Buffer.concat(chunks).toString());}catch{throw new RequestError(400,'Invalid JSON.');}
}
export function createPreview(options={}){
  const dispatch=createApi(options);
  return http.createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    function reply(r){res.writeHead(r.status,{'Content-Type':'application/json',...r.headers});res.end(r.body===undefined?undefined:JSON.stringify(r.body));}
    try{
      const url=new URL(req.url,'http://localhost'), route=url.pathname;
      if((req.method==='GET'||req.method==='HEAD') && !/^\/(tasks(?:\/|$)|inquiries$|health$)/.test(route)){
        const file=path.resolve(root,'.'+(route==='/'?'/index.html':route==='/workspace'?'/workspace.html':decodeURIComponent(route)));
        if(file.startsWith(root) && mime[path.extname(file)]){
          try{const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]});return res.end(req.method==='HEAD'?undefined:data);}catch(error){if(error.code!=='ENOENT'&&error.code!=='EISDIR')throw error;}
        }
      }
      const query={};for(const [k,v] of url.searchParams){query[k]=Object.hasOwn(query,k)?[].concat(query[k],v):v;}
      const body=['POST','PUT'].includes(req.method)?await readJson(req):undefined;
      reply(dispatch(req.method,route,query,body));
    }catch(error){reply(errorResponse(error));}
  });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||3000);createPreview({seed:process.env.SEED_DEMO==='1'}).listen(port,'127.0.0.1',()=>console.log(`Local preview: http://127.0.0.1:${port}`));
}
