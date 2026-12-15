import type { Metadata } from 'next';
import { cms } from '../db/cms';
export function pageMetadata(id: string): Metadata {
  const page = cms().get(id, true)?.document;
  if (!page) return { robots: { index: false, follow: false } };
  const origin = process.env.SITE_URL || 'https://www.loscuts.com';
  const canonical = new URL(page.slug, origin).href;
  const images = page.seo.image.src
    ? [
        {
          url: new URL(page.seo.image.src, origin).href,
          alt: page.seo.image.alt,
        },
      ]
    : [];
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical },
    robots: { index: !page.seo.noindex, follow: !page.seo.noindex },
    openGraph: {
      type: 'website',
      siteName: 'LOS CUTS',
      url: canonical,
      title: page.seo.title,
      description: page.seo.description,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: page.seo.title,
      description: page.seo.description,
      images: images.map((x) => x.url),
    },
  };
}
