import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
const appRoot=new URL('../src/app/',import.meta.url).pathname;
const violations=[];
async function walk(dir){const entries=await readdir(dir,{withFileTypes:true});const result=[];for(const entry of entries){const path=join(dir,entry.name);if(entry.isDirectory())result.push(...await walk(path));else if(entry.isFile()&&path.endsWith('.ts'))result.push(path);}return result;}
const files=await walk(appRoot);
for(const file of files){
 const source=await readFile(file,'utf8');const rel=relative(appRoot,file).split(sep).join('/');
 const area=rel.startsWith('core/')?'core':rel.startsWith('shared/')?'shared':rel.startsWith('features/')?'feature':'shell';
 const imports=[...source.matchAll(/from\s+['"]([^'"]+)['"]/g)].map(match=>match[1]);
 for(const specifier of imports){
  if(!specifier.startsWith('.'))continue;
  const target=join(file,'..',specifier).replaceAll('\\','/');const targetRel=relative(appRoot,target).split(sep).join('/');
  if(area==='core'&&(targetRel.startsWith('features/')||targetRel.startsWith('pages/')))violations.push(`${rel} must not depend on feature pages (${specifier})`);
  if(area==='shared'&&(targetRel.startsWith('features/')||targetRel.startsWith('core/')))violations.push(`${rel} must not depend on core or feature code (${specifier})`);
  if(area==='feature'){const feature=rel.split('/')[1];if(targetRel.startsWith('features/')&&targetRel.split('/')[1]!==feature)violations.push(`${rel} imports another feature directly (${specifier})`);}
 }
}
const routes=await readFile(join(appRoot,'app.routes.ts'),'utf8');
if(/component:\s*[A-Z]/.test(routes)||!routes.includes('loadComponent:'))violations.push('Route pages must use lazy loadComponent imports.');
if(violations.length){console.error('Architecture violations:\n'+violations.map(item=>' - '+item).join('\n'));process.exitCode=1;}
else console.log(`Architecture checks passed for ${files.length} TypeScript files.`);
