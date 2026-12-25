import { categories, categoryNotes } from './gallery-types.ts';
import explore from './explore.json' with { type: 'json' };
import defaults from './cms-defaults.json' with { type: 'json' };

export type ImageValue = { src: string; alt: string };
export type Fields = Record<string, unknown>;
export type Field = {
  label: string;
  type: 'text' | 'long' | 'url' | 'image' | 'video' | 'list';
  fields?: Record<string, Field>;
};
const text = (label: string): Field => ({ label, type: 'text' });
const long = (label: string): Field => ({ label, type: 'long' });
const url = (label: string): Field => ({ label, type: 'url' });
const image = (label: string): Field => ({ label, type: 'image' });
const list = (label: string, fields: Record<string, Field>): Field => ({
  label,
  type: 'list',
  fields,
});
const heading = { heading: text('Heading'), subtitle: long('Supporting text') };
const action = { button: text('Button text'), href: url('Button destination') };
const links = list('Links', {
  title: text('Title'),
  detail: long('Description'),
  href: url('Destination'),
});
export const sectionTypes: Record<
  string,
  { label: string; fields: Record<string, Field> }
> = {
  'explore-menu': {
    label: 'Explore menu',
    fields: {
      logo: image('Logo'),
      links: list('Links', {
        title: text('Title'),
        href: url('Destination'),
      }),
      button: text('Button'),
      href: url('Destination'),
    },
  },
  'explore-hero': {
    label: 'Explore introduction',
    fields: {
      eyebrow: text('Introduction'),
      heading: long('Heading'),
      secondLine: text('Second line'),
      intro: long('Opening text'),
      detail: long('Description'),
      button: text('Button'),
      href: url('Destination'),
      galleryLabel: text('Gallery label'),
      galleryHref: url('Gallery destination'),
      note: long('Note'),
      play: text('Play button'),
      title: text('Title'),
      caption: long('Caption'),
      video: { label: 'Video URL', type: 'video' },
      image: image('Photo'),
    },
  },
  'explore-areas': {
    label: 'Service areas',
    fields: {
      areas: list('Locations', {
        title: text('Title'),
      }),
    },
  },
  'explore-services': {
    label: 'Service cards',
    fields: {
      eyebrow: text('Introduction'),
      heading: long('Heading'),
      intro: long('Opening text'),
      button: text('Button'),
      href: url('Destination'),
      signature: text('Signature'),
      title: text('Title'),
      subtitle: text('Subtitle'),
      cards: list('Cards', {
        name: text('Name'),
        detail: long('Description'),
        image: image('Photo'),
        button: text('Button'),
        href: url('Destination'),
      }),
      galleryLabel: text('Gallery label'),
      galleryHref: url('Gallery destination'),
      note: long('Note'),
      bookingLabel: text('Booking label'),
      travelTitle: text('Travel title'),
      travel: long('Travel details'),
      smsLabel: text('Text link label'),
      smsHref: url('Text message destination'),
    },
  },
  'explore-clients': {
    label: 'Who we serve',
    fields: {
      eyebrow: text('Introduction'),
      heading: long('Heading'),
      intro: long('Opening text'),
      cards: list('Cards', {
        image: image('Photo'),
        title: text('Title'),
        body: long('Text'),
        href: url('Destination'),
      }),
      note: long('Note'),
      benefits: list('Benefits', {
        title: text('Title'),
      }),
    },
  },
  'explore-events': {
    label: 'Private occasions',
    fields: {
      image: image('Photo'),
      eyebrow: text('Introduction'),
      heading: long('Heading'),
      intro: long('Opening text'),
      button: text('Button'),
      cards: list('Cards', {
        name: text('Name'),
        detail: long('Description'),
      }),
      other: list('Other occasions', {
        title: text('Title'),
      }),
    },
  },
  'explore-reviews': {
    label: 'Booksy and Google reviews',
    fields: {
      eyebrow: text('Introduction'),
      heading: long('Heading'),
      button: text('Button'),
      href: url('Destination'),
      reviews: list('Client reviews', {
        title: text('Title'),
        quote: long('Review text'),
        credit: text('Client and service'),
        button: text('Button'),
        href: url('Destination'),
      }),
      shopLabel: text('Shop label'),
      shop: long('Shop'),
      body: long('Text'),
      shopButton: text('Shop button'),
      shopHref: url('Shop destination'),
    },
  },
  'explore-about': {
    label: 'Barber and location',
    fields: {
      image: image('Photo'),
      play: text('Play button'),
      video: { label: 'Video URL', type: 'video' },
      poster: image('Video cover'),
      title: text('Title'),
      caption: long('Caption'),
      eyebrow: text('Introduction'),
      heading: long('Heading'),
      intro: long('Opening text'),
      body: long('Text'),
      skill: text('Specialty'),
      location: text('Location'),
      signature: text('Signature'),
      button: text('Button'),
      href: url('Destination'),
      shopLabel: text('Shop label'),
      shop: long('Shop'),
      address: long('Address'),
      mapHref: url('Map destination'),
      mapLabel: text('Map label'),
      note: long('Note'),
      mobileLabel: text('Mobile label'),
      mobileHref: url('Mobile destination'),
    },
  },
  'explore-faq': {
    label: 'Frequently asked questions',
    fields: {
      heading: long('Heading'),
      questions: list('Questions and answers', {
        title: text('Title'),
        body: long('Text'),
      }),
    },
  },
  'explore-end': {
    label: 'Explore footer and phone shortcuts',
    fields: {
      logo: image('Logo'),
      links: list('Links', {
        title: text('Title'),
        href: url('Destination'),
      }),
      button: text('Button'),
      href: url('Destination'),
      brand: text('Brand'),
      signature: text('Signature'),
      location: text('Location'),
      shortcuts: list('Phone shortcuts', {
        title: text('Title'),
        href: url('Destination'),
      }),
    },
  },
  'home-hero': {
    label: 'Homepage introduction',
    fields: {
      eyebrow: long('Introduction'),
      heading: long('Main heading'),
      location: long('Location'),
      ...action,
      shortcuts: links,
      values: list('Values', { title: text('Value') }),
      signature: long('Signature'),
    },
  },
  gallery: {
    label: 'Haircut gallery',
    fields: {
      ...heading,
      footer: text('Closing heading'),
      button: text('Booking button'),
      bookingHref: url('Booking destination'),
      bookPhoto: text('Booking button on enlarged photos'),
      contactLabel: text('Contact link text'),
      contactHref: url('Contact destination'),
      clipsIntro: text('Video introduction'),
      ...Object.fromEntries(
        categories.map((c, i) => ['category' + i, long(c + ' description')]),
      ),
      emptyHeading: text('Empty category heading'),
      emptyText: long('Empty category text'),
      emptyButton: text('Show all button'),
      clipsHeading: text('Video heading'),
      clips: list('Videos', {
        title: text('Title'),
        image: image('Video cover'),
        video: { label: 'Video URL', type: 'video' },
      }),
    },
  },
  intro: {
    label: 'Introduction',
    fields: {
      ...heading,
      image: image('Photo'),
      body: long('Body text'),
      values: list('Highlights', { title: text('Text') }),
      ...action,
      signature: long('Signature'),
      links,
    },
  },
  services: {
    label: 'Service menu',
    fields: {
      shopLabel: text('Shop tab'),
      mobileLabel: text('Mobile tab'),
      shop: list('Shop services', {
        name: text('Service name'),
        detail: text('Price note'),
        image: image('Photo'),
        href: url('Booking link'),
      }),
      mobile: list('Mobile services', {
        name: text('Service name'),
        detail: text('Price'),
        image: image('Photo'),
        href: url('Link'),
      }),
      note: long('Mobile note'),
      ...action,
      banner: image('Banner photo'),
      bannerText: long('Banner text'),
    },
  },
  'mobile-hero': {
    label: 'Mobile introduction',
    fields: {
      ...heading,
      image: image('Photo'),
      locations: list('Locations', { title: text('Location') }),
      ...action,
      promise: long('Closing line'),
    },
  },
  setup: {
    label: 'Mobile setup',
    fields: {
      eyebrow: text('Introduction'),
      ...heading,
      body: long('Body text'),
      cards: list('Highlights', { title: text('Title'), body: long('Text') }),
      signature: text('Closing line'),
    },
  },
  prices: {
    label: 'Packages and prices',
    fields: {
      items: list('Packages', {
        name: text('Name'),
        price: text('Price'),
        description: long('Description'),
        image: image('Photo'),
      }),
    },
  },
  travel: {
    label: 'Travel and booking',
    fields: {
      heading: text('Heading'),
      paragraphs: list('Details', { body: long('Text') }),
      ...action,
      question: text('Text message link'),
      phone: url('Text message destination'),
      footer: text('Footer link text'),
      footerHref: url('Footer destination'),
      signature: text('Footer line'),
    },
  },
  'event-hero': {
    label: 'Event introduction',
    fields: {
      back: text('Back link text'),
      backHref: url('Back link destination'),
      eyebrow: text('Introduction'),
      ...heading,
      image: image('Photo (leave empty to use website events photo)'),
      note: long('Pricing note'),
    },
  },
  groups: {
    label: 'Group packages',
    fields: {
      items: list('Packages', {
        name: text('Name'),
        description: long('Description'),
        price: text('Price'),
      }),
    },
  },
  quote: {
    label: 'Group inquiry',
    fields: {
      ...heading,
      button: text('Inquiry button'),
      occasion: text('Inquiry type'),
      formTitle: text('Inquiry form heading'),
      formIntro: long('Inquiry form introduction'),
      reviewTitle: text('Review heading'),
      reviewIntro: long('Review instructions'),
      phone: url('Phone link'),
      phoneLabel: text('Phone number'),
      footer: text('Footer link text'),
      href: url('Footer destination'),
      signature: text('Footer line'),
    },
  },
  profile: {
    label: 'Connect introduction',
    fields: {
      image: image('Profile photo'),
      eyebrow: text('Introduction'),
      ...heading,
      location: text('Location'),
      ...action,
      detail: text('Booking description'),
    },
  },
  social: {
    label: 'Social links',
    fields: {
      heading: text('Heading'),
      links: list('Social accounts', {
        title: text('Name'),
        href: url('Profile URL'),
      }),
      note: long('Help text'),
    },
  },
  reviews: {
    label: 'Client reviews',
    fields: { image: image('Review collage'), caption: long('Caption') },
  },
  'link-list': { label: 'Links', fields: { heading: text('Heading'), links } },
  film: {
    label: 'Introduction video',
    fields: {
      heading: text('Heading'),
      eyebrow: text('Introduction'),
      button: text('Play button'),
      video: {
        label: 'Video URL (leave empty to use website video)',
        type: 'video',
      },
      image: image('Cover photo (leave empty to use website cover)'),
    },
  },
  contact: {
    label: 'Contact information',
    fields: {
      ...heading,
      phone: url('Call destination'),
      textButton: text('Text button'),
      callButton: text('Call button'),
      emailButton: text('Email button'),
      phoneLabel: text('Phone number'),
      sms: url('Text destination'),
      email: url('Email destination'),
      emailLabel: text('Email address'),
      address: long('Shop address'),
      shop: text('Shop name'),
      map: url('Map destination'),
      bookingHref: url('Appointment destination'),
      hours: text('Availability'),
      hoursNote: text('Availability note'),
      ...action,
      footer: text('Footer link text'),
      footerHref: url('Footer destination'),
      signature: text('Closing line'),
      location: text('Location'),
    },
  },
  kit: {
    label: 'CAPOBELLO kit',
    fields: {
      eyebrow: text('Introduction'),
      ...heading,
      name: text('Product name'),
      price: text('Displayed price (update Shopify separately)'),
      priceNote: text('Price note'),
      description: long('Kit contents'),
      shipping: long('Shipping note'),
      button: text('Shop button'),
      image: image('Product photo'),
      unavailable: text('Button when checkout is off'),
      caption: long('Photo caption'),
    },
  },
  lineup: {
    label: 'Kit contents',
    fields: {
      eyebrow: text('Introduction'),
      heading: text('Heading'),
      items: list('Contents', {
        image: image('Item photo (optional)'),
        name: text('Name'),
        detail: long('Description'),
      }),
    },
  },
  signup: {
    label: 'CAPOBELLO updates',
    fields: {
      eyebrow: text('Introduction'),
      ...heading,
      emailHeading: text('Signup heading'),
      emailText: long('Signup text'),
      emailButton: text('Signup button'),
      emailNote: long('Signup note'),
      pending: long('Text before signup opens'),
      follow: text('Follow button'),
      followHref: url('Social destination'),
      image: image('Artwork'),
      caption: long('Caption'),
      links,
    },
  },
  tools: {
    label: 'Recommended tools',
    fields: {
      eyebrow: text('Introduction'),
      ...heading,
      disclosure: long('Affiliate disclosure'),
      featuredLabel: text('Featured label'),
      featuredNote: long('Featured model / color note'),
      featuredButton: text('Featured button'),
      productButton: text('Other product buttons'),
      products: list('Products', {
        name: text('Name'),
        color: text('Color / model'),
        category: text('Category'),
        href: url('Paid link'),
        image: image('Product photo'),
      }),
      links,
    },
  },
  text: {
    label: 'Text and button',
    fields: { ...heading, body: long('Body text'), ...action },
  },
  image: {
    label: 'Photo',
    fields: { image: image('Photo'), caption: long('Caption') },
  },
  'image-grid': {
    label: 'Photo collection',
    fields: {
      heading: text('Heading'),
      photos: list('Photos', {
        image: image('Photo'),
        caption: text('Caption'),
      }),
    },
  },
  navigation: {
    label: 'Navigation and branding',
    fields: {
      brand: text('Brand name'),
      tagline: text('Brand description'),
      logo: image('Logo'),
      links,
      ...action,
    },
  },
  footer: {
    label: 'Website footer',
    fields: { heading: text('Signature'), subtitle: text('Footer text') },
  },
};
export type Section = {
  id: string;
  type: string;
  label: string;
  visible: boolean;
  fields: Fields;
};
export type PageDocument = {
  id: string;
  name: string;
  slug: string;
  seo: {
    title: string;
    description: string;
    image: ImageValue;
    noindex: boolean;
  };
  sections: Section[];
};
// Extend stored drafts and history on read. Existing values, including intentional
// empty strings, always win. No database rewrite or reseeding is necessary.
const additions: Record<string, Fields> = {
  contact: { textButton: 'Text', callButton: 'Call', emailButton: 'Email' },
  gallery: {
    bookingHref:
      'https://booksy.com/en-us/465807_los-the-shave-cave-barber-lounge_barber-shop_108476_winston',
    bookPhoto: 'Book this kind of cut',
    contactLabel: 'Connect with Carlos',
    contactHref: '/connect',
    clipsIntro: 'THE DETAILS IN MOTION',
    ...Object.fromEntries(
      categories.map((c, i) => ['category' + i, categoryNotes[c]]),
    ),
    emptyHeading: 'More work is on the way.',
    emptyText:
      'Carlos is adding examples in this category. Explore All Work or ask him about the style you have in mind.',
    emptyButton: 'See all work',
  },
  'event-hero': { backHref: '/connect' },
  quote: {
    occasion: 'group or event grooming',
    formTitle: 'Let’s make it personal.',
    formIntro:
      'Tell Carlos a little about your event. He’ll confirm availability and a personal quote.',
    reviewTitle: 'Your occasion, in good hands.',
    reviewIntro: 'Review your message, then send it to Carlos by text.',
  },
  tools: { productButton: 'View on Amazon (paid link)' },
  kit: { unavailable: 'Coming soon' },
};
export function withEditorDefaults(page: PageDocument): PageDocument {
  return {
    ...page,
    sections: page.sections.map((s) =>
      s.type === 'lineup'
        ? {
            ...s,
            fields: {
              ...s.fields,
              items: (s.fields.items as Fields[]).map((item) => ({
                image: { src: '', alt: '' },
                ...item,
              })),
            },
          }
        : additions[s.type]
          ? { ...s, fields: { ...additions[s.type], ...s.fields } }
          : s,
    ),
  };
}
export const defaultPages = ([...defaults, explore] as PageDocument[]).map(
  withEditorDefaults,
);
export const addableTypes = ['text', 'image', 'image-grid', 'link-list'];
export const reservedSlugs = new Set([
  'admin',
  'api',
  'auth',
  'book',
  'contact',
  'products',
  'explore',
  'capbello',
  '_next',
  'media',
  'icons',
  'robots.txt',
  'sitemap.xml',
]);
export function blankFields(fields: Record<string, Field>): Fields {
  return Object.fromEntries(
    Object.entries(fields).map(([key, field]) => [
      key,
      field.type === 'list'
        ? []
        : field.type === 'image'
          ? { src: '', alt: '' }
          : '',
    ]),
  );
}
export function newSection(type: string, id: string): Section {
  if (!Object.hasOwn(sectionTypes, type)) throw Error('Choose a section type.');
  return {
    id,
    type,
    label: sectionTypes[type].label,
    visible: true,
    fields: blankFields(sectionTypes[type].fields),
  };
}
export function safeUrl(value: string, media = false) {
  if (!value) return true;
  if (/[\\\u0000-\u0020]/.test(value) || /%0[0ad]/i.test(value)) return false;
  if (/^\/(?!\/)/.test(value) || (!media && /^#[a-zA-Z0-9_-]+$/.test(value)))
    return true;
  try {
    const u = new URL(value);
    return (
      u.protocol === 'https:' ||
      (!media && ['mailto:', 'tel:', 'sms:'].includes(u.protocol))
    );
  } catch {
    return false;
  }
}
function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function string(
  value: unknown,
  max: number,
  label: string,
): asserts value is string {
  if (typeof value !== 'string' || value.length > max)
    throw Error(`${label} must be text under ${max} characters.`);
}
function validateFields(
  value: unknown,
  spec: Record<string, Field>,
  path: string,
) {
  if (
    !object(value) ||
    Object.keys(value).length !== Object.keys(spec).length ||
    Object.keys(value).some((k) => !Object.hasOwn(spec, k))
  )
    throw Error(`Check the fields in ${path}.`);
  for (const [key, field] of Object.entries(spec)) {
    const v = value[key],
      label = `${path}: ${field.label}`;
    if (field.type === 'list') {
      if (!Array.isArray(v) || v.length > 60)
        throw Error(`${label}: use up to 60 items.`);
      v.forEach((item, i) =>
        validateFields(item, field.fields!, label + ' #' + (i + 1)),
      );
    } else if (field.type === 'image') {
      if (!object(v) || Object.keys(v).sort().join(',') !== 'alt,src')
        throw Error(`Choose a photo for ${label}.`);
      string(v.src, 2000, label);
      string(v.alt, 250, 'Photo description');
      if (!safeUrl(v.src, true))
        throw Error(`Use a website image or HTTPS photo for ${label}.`);
    } else {
      string(
        v,
        field.type === 'long'
          ? 6000
          : field.type === 'url' || field.type === 'video'
            ? 2000
            : 500,
        label,
      );
      if (
        (field.type === 'url' || field.type === 'video') &&
        !safeUrl(v, field.type === 'video')
      )
        throw Error(
          `Check ${label}. Use https:// for websites or / for a page on this site.`,
        );
    }
  }
}
export function validatePage(value: unknown): PageDocument {
  if (!object(value)) throw Error('Choose a page.');
  for (const [key, max] of [
    ['id', 64],
    ['name', 100],
    ['slug', 80],
  ] as const)
    string(value[key], max, key);
  if (
    !/^[a-z0-9][a-z0-9-]*$/.test(value.id as string) ||
    !(value.name as string).trim()
  )
    throw Error('Give the page a name.');
  const original = defaultPages.find((p) => p.id === value.id);
  if (
    original
      ? value.slug !== original.slug
      : !/^\/[a-z][a-z0-9-]*$/.test(value.slug as string) ||
        reservedSlugs.has((value.slug as string).slice(1)) ||
        value.id !== (value.slug as string).slice(1)
  )
    throw Error(
      'Use a unique page address with lowercase letters, numbers, and hyphens.',
    );
  if (!object(value.seo)) throw Error('Check the search appearance.');
  string(value.seo.title, 120, 'Search title');
  string(value.seo.description, 320, 'Search description');
  if (
    !(value.seo.title as string).trim() ||
    typeof value.seo.noindex !== 'boolean'
  )
    throw Error('Add a search title.');
  validateFields(
    { image: value.seo.image },
    { image: image('Share image') },
    'Search appearance',
  );
  if (!Array.isArray(value.sections) || value.sections.length > 40)
    throw Error('Use up to 40 sections per page.');
  const seen = new Set();
  for (const s of value.sections) {
    if (
      !object(s) ||
      typeof s.id !== 'string' ||
      !/^[a-zA-Z0-9-]{1,80}$/.test(s.id) ||
      seen.has(s.id) ||
      typeof s.type !== 'string' ||
      !Object.hasOwn(sectionTypes, s.type) ||
      typeof s.visible !== 'boolean'
    )
      throw Error('Check the page sections.');
    seen.add(s.id);
    string(s.label, 100, 'Section name');
    const builtin = original?.sections.find((x) => x.id === s.id);
    if (builtin ? s.type !== builtin.type : !addableTypes.includes(s.type))
      throw Error('Choose an available section type.');
    validateFields(s.fields, sectionTypes[s.type].fields, s.label as string);
  }
  return JSON.parse(JSON.stringify(value)) as PageDocument;
}
