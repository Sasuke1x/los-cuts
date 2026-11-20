import type { Metadata } from 'next';
import ToolsCatalog from './tools-catalog';
import './tools.css';
export const metadata: Metadata = {title:'Recommended Tools | Los Cuts',description:'Barber tools, mobile gear, and grooming essentials selected by Los.',alternates:{canonical:'https://www.loscuts.com/recommended-tools'}};
export default function Tools(){return <main className="tools-page"><header><p className="tools-kicker">THE LOS CUTS LINEUP</p><h1>Recommended tools.</h1><p>Barber tools, mobile gear, and grooming essentials.</p></header><p className="tools-disclosure">As an Amazon Associate I earn from qualifying purchases.</p><ToolsCatalog/></main>}
