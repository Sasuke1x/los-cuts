import {bindings} from '../db/gallery';
import {getChatGPTUser} from './chatgpt-auth';
export async function isGalleryEditor(){
 const user=await getChatGPTUser();if(!user)return false;
 const configured=bindings().GALLERY_EDITOR_EMAILS||'';
 const allowed=configured.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
 return allowed.includes(user.email.toLowerCase());
}
export function sameOrigin(request:Request){const origin=request.headers.get('origin');return !!origin&&origin===new URL(request.url).origin}
