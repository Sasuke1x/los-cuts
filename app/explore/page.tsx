import Experience from '../experience';
import {listWork} from '../../db/gallery';
export const dynamic='force-dynamic';
export default async function Page(){return <Experience initialWork={await listWork()}/>}
