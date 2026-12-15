import { notFound } from 'next/navigation';
import { cms } from '../../db/cms';
import { pageMetadata } from '../../lib/cms-metadata';
import PublishedPage from '../cms-page';
export const dynamic = 'force-dynamic';
function lookup(slug: string) {
  const p = cms()
    .list()
    .find((x) => x.document.slug === '/' + slug);
  if (!p || !p.published) notFound();
  return p.document.id;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return pageMetadata(lookup((await params).slug));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <PublishedPage id={lookup((await params).slug)} />;
}
