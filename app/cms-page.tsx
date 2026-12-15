import { notFound } from 'next/navigation';
import { cms } from '../db/cms';
import { listWork } from '../db/gallery';
import { siteMedia } from '../db/site-media';
import { commerceLinks } from '../lib/commerce';
import CmsRenderer from './cms-renderer';
export default async function PublishedPage({
  id,
  draft = false,
}: {
  id: string;
  draft?: boolean;
}) {
  const record = cms().get(id, !draft);
  if (!record) notFound();
  return (
    <CmsRenderer
      document={record.document}
      media={siteMedia()}
      work={await listWork()}
      commerce={commerceLinks()}
    />
  );
}
