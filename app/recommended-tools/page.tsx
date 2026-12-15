import PublishedPage from '../cms-page';
import { pageMetadata } from '../../lib/cms-metadata';
export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return pageMetadata('recommended-tools');
}
export default function Page() {
  return <PublishedPage id="recommended-tools" />;
}
