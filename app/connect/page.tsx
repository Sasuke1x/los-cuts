import Connect from './connect-client';
import { siteMedia } from '../../db/site-media';
export const dynamic = 'force-dynamic';
export default function Page() {
  return <Connect media={siteMedia()} />;
}
