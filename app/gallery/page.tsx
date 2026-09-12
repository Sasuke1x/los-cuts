import {listWork} from '../../db/gallery';
import Gallery from './gallery-client';
import './gallery.css';
export const metadata={title:'Haircut Gallery | LOS CUTS',description:'Explore real fades, tapers, specialty cuts, texture, and beard work by Carlos in Winston-Salem.'};
export const dynamic="force-dynamic";
export default async function Page(){return <Gallery initialWork={await listWork()}/>}
