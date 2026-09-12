import HomeShowcase from './home-showcase';
import {listWork} from '../db/gallery';
export const dynamic='force-dynamic';
export default async function Page(){return <HomeShowcase initialWork={await listWork()}/>}
