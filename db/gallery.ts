import {env} from 'cloudflare:workers';
import seed from '../content/gallery.json';
import type {Work} from '../content/gallery-types';
type Bindings={DB:D1Database;GALLERY:R2Bucket;GALLERY_EDITOR_EMAILS?:string};
export function bindings(){return env as unknown as Bindings}
export async function listWork(includeHidden=false):Promise<Work[]>{
 const {results}=await bindings().DB.prepare('SELECT id,src,title,categories,visible,featured,position FROM gallery_work ORDER BY position,created_at DESC').all();
 const items=new Map<string,Work>(seed.map(p=>[p.id,p]));
 for(const row of results){items.set(String(row.id),{id:String(row.id),src:String(row.src),title:String(row.title),categories:JSON.parse(String(row.categories)),visible:!!row.visible,featured:!!row.featured,position:Number(row.position)});}
 return [...items.values()].filter(p=>includeHidden||p.visible).sort((a,b)=>a.position-b.position);
}
