import type { Metadata } from 'next';
import './globals.css';
import './editorial.css';
export const metadata: Metadata = {title:'LOS CUTS — Luxury Mobile Barbering',description:'Premium grooming. Wherever you are. Private mobile appointments and in-shop barbering with Carlos Ontiveros in Winston-Salem.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
