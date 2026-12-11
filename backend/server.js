import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApi, errorResponse } from './api.js';
const publicDir = fileURLToPath(new URL('../public/',import.meta.url));
export function createApp(options = {}) {
  const app = express(), dispatch = createApi(options);
  app.disable('x-powered-by');
  app.use((_req,res,next)=>{res.set('X-Content-Type-Options','nosniff');next();});
  app.use(express.json({limit:'32kb'}));
  app.get('/workspace',(_req,res)=>res.sendFile(path.join(publicDir,'workspace.html')));
  app.use(express.static(publicDir));
  app.use((req,res,next)=>{
    try {
      const response=dispatch(req.method,req.path,req.query,req.body);
      res.set(response.headers).status(response.status);
      if(response.body === undefined) return res.end();
      return res.json(response.body);
    } catch(error) { next(error); }
  });
  app.use((error,_req,res,_next)=>{
    const response=errorResponse(error);
    if(response.status===500) console.error(error);
    res.status(response.status).json(response.body);
  });
  return app;
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const port=Number(process.env.PORT || 3000);
  createApp({seed:process.env.SEED_DEMO==='1'}).listen(port,()=>console.log(`Osumare: http://localhost:${port}`));
}
