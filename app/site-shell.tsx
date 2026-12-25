'use client';
import { usePathname } from 'next/navigation';
import { Menu, ArrowUpRight } from 'lucide-react';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { BOOKSY } from './booking';
export function Wordmark({ settings }: { settings?: any } = {}) {
  return (
    <a
      className="lc-wordmark"
      href="/"
      aria-label={settings?.logo.alt || settings?.brand || 'Los Cuts home'}
    >
      <span className="lc-monogram">
        <img
          src={settings?.logo.src || '/media/los-cuts-monogram.svg'}
          width={430}
          height={560}
          alt=""
        />
      </span>
      <span className="lc-wordmark-type">
        <strong>{settings?.brand || 'LOS CUTS'}</strong>
        <small>{settings?.tagline || 'MOBILE & SHOP BARBER'}</small>
      </span>
    </a>
  );
}
export default function SiteShell({
  children,
  settings,
}: {
  children: React.ReactNode;
  settings?: any;
}) {
  const path = usePathname();
  if (path === '/admin' || path.startsWith('/admin/') || path === '/explore')
    return children;
  return (
    <WebsiteFrame settings={settings} path={path}>
      {children}
    </WebsiteFrame>
  );
}
export function WebsiteFrame({
  children,
  settings,
  path,
}: {
  children: React.ReactNode;
  settings?: any;
  path: string;
}) {
  const fallbackLinks = [
    ['Home', '/'],
    ['Services', '/services'],
    ['Gallery', '/gallery'],
    ['About Los', '/about'],
    ['Mobile barber', '/mobile'],
    ['Weddings & events', '/events'],
    ['CAPOBELLO', '/capobello'],
    ['Items', '/items'],
    ['Tools', '/recommended-tools'],
    ['Connect', '/connect'],
  ];
  const nav = settings?.sections.find(
    (s: any) => s.type === 'navigation' && s.visible,
  )?.fields;
  const footer = settings?.sections.find(
    (s: any) => s.type === 'footer' && s.visible,
  )?.fields;
  const links: string[][] = nav
    ? nav.links.map((x: any) => [x.title, x.href])
    : settings
      ? []
      : fallbackLinks;
  return (
    <div className="lc-site">
      {(!settings || nav) && (
        <header className="lc-header">
          <Wordmark settings={nav} />
          <nav className="lc-desktop-nav" aria-label="Main navigation">
            {links.map(([label, href]) => (
              <a
                key={label + href}
                href={href}
                aria-current={path === href ? 'page' : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          <Sheet>
            <SheetTrigger className="lc-menu" aria-label="Open navigation">
              <Menu />
            </SheetTrigger>
            <SheetContent className="lc-menu-panel">
              <SheetTitle className="sr-only">Los Cuts navigation</SheetTitle>
              <a
                className="lc-menu-logo"
                href="/"
                aria-label={
                  nav?.logo.alt || nav?.brand || 'Los Cuts home'
                }
              >
                <img
                  src={
                    nav?.logo.src &&
                    nav.logo.src !== '/media/los-cuts-monogram.svg'
                      ? nav.logo.src
                      : '/media/los-cuts-lockup.svg'
                  }
                  width={1075}
                  height={855}
                  alt={nav?.logo.alt || nav?.brand || 'Los Cuts'}
                />
              </a>
              <SheetDescription className="sr-only">
                Choose a page or book your cut.
              </SheetDescription>
              <nav>
                {links.map(([label, href]) => (
                  <a
                    key={label + href}
                    href={href}
                    aria-current={path === href ? 'page' : undefined}
                  >
                    {label}
                    <ArrowUpRight size={18} />
                  </a>
                ))}
              </nav>
              <a className="gold-button" href={nav?.href || BOOKSY}>
                {nav?.button || 'Book your cut'} <ArrowUpRight size={18} />
              </a>
            </SheetContent>
          </Sheet>
        </header>
      )}
      {children}
      {footer && (
        <footer className="lc-footer">
          <p>{footer?.heading}</p>
          <span>{footer?.subtitle}</span>
        </footer>
      )}
    </div>
  );
}
