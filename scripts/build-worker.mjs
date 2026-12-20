import { readdir, readFile, mkdir, rm, writeFile, cp } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
const root=process.cwd(),dist=resolve(root,'dist'),source=resolve(root,'public');
const assets={};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.wav':'audio/wav','.png':'image/png'};
async function visit(dir,prefix=''){for(const e of await readdir(dir,{withFileTypes:true})){const path=resolve(dir,e.name),rel=prefix+e.name;if(e.isDirectory())await visit(path,rel+'/');else{const type=types[extname(e.name)];if(type){assets['/'+rel]={type,base64:(await readFile(path)).toString('base64')}}}}}
await visit(source);
await rm(dist,{recursive:true,force:true});
await mkdir(resolve(dist,'server'),{recursive:true});await mkdir(resolve(dist,'.openai'),{recursive:true});
const worker=await readFile(resolve(root,'worker/index.js'),'utf8');
await writeFile(resolve(dist,'server/index.js'),'const ASSETS='+JSON.stringify(assets)+';\n'+worker);
await cp(resolve(root,'.openai/hosting.json'),resolve(dist,'.openai/hosting.json'));await cp(resolve(root,'drizzle'),resolve(dist,'drizzle'),{recursive:true});
console.log('Built Worker with '+Object.keys(assets).length+' assets');
