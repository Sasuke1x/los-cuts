import type { Metadata } from 'next';
import './globals.css';
import './fonts.css';
import './editorial.css';
export const metadata: Metadata = {title:'LOS CUTS — Luxury Mobile Barbering',description:'Premium grooming. Wherever you are. Mobile barbering with Carlos Ontiveros for homes, families, professionals, seniors, and events in Winston-Salem, Lewisville, Clemmons, Kernersville, and Advance.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
