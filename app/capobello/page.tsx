import PublishedPage from '../cms-page';
import { pageMetadata } from '../../lib/cms-metadata';
export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return pageMetadata('capobello');
}
export default function Page() {
  return <PublishedPage id="capobello" />;
}
