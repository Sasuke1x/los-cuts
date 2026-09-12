import {getChatGPTUser,chatGPTSignInPath} from '../../chatgpt-auth';
import {isGalleryEditor} from '../../gallery-access';
import Manager from './manager';
import './manager.css';
export const dynamic='force-dynamic';
export const metadata={title:'Gallery Manager | LOS CUTS',robots:{index:false,follow:false}};
export default async function Page(){const user=await getChatGPTUser();if(!user)return <main className="manager-access"><h1>Your work. Your gallery.</h1><p>Sign in to upload photos and organize Carlos’s work.</p><a className="gold-button" href={chatGPTSignInPath('/admin/gallery')} target="_top">Sign in with ChatGPT</a><a href="/gallery">Back to the gallery</a></main>;if(!await isGalleryEditor())return <main className="manager-access"><h1>This account isn’t an editor.</h1><p>Ask the site owner to authorize the email on your ChatGPT account.</p><a href="/signout-with-chatgpt?return_to=/admin/gallery" target="_top">Sign out and use another account</a></main>;return <Manager/>}
