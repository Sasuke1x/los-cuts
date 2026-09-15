import Events from './events-client';
import { siteMedia } from '../../db/site-media';
export const dynamic = 'force-dynamic';
export default function Page() {
  return <Events media={siteMedia()} />;
}
