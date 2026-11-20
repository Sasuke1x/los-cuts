import type { Metadata } from 'next';
import { ArrowUpRight, Mail } from 'lucide-react';
import { commerceLinks } from '../../lib/commerce';
import '../commerce.css';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Get First Dibs · CAPOBELLO | Los Cuts', description: 'Get ready for the next CAPOBELLO drop. Men’s grooming by Los Cuts.', alternates: {canonical:'https://www.loscuts.com/capobello'},openGraph:{title:'CAPOBELLO — Get first dibs',images:['https://www.loscuts.com/media/capobello-coming-soon.png']} };
export default function Capobello() {
  const {email} = commerceLinks();
  return <main className="commerce-page"><section className="commerce-hero commerce-signup">
    <div className="commerce-copy"><p className="commerce-kicker">CAPOBELLO™ · BY LOS CUTS</p><h1>Get first dibs<br/>on the <em>next drop.</em></h1><p className="commerce-lead">A new chapter in grooming. Early access and future offers, all in one place.</p>
    <section className="commerce-email" aria-labelledby="email-heading"><Mail size={24}/><h2 id="email-heading">Stay in the know.</h2>
      {email ? <><p>Join with just your email. No phone number needed.</p><a className="gold-button" href={email}>Join the email list <ArrowUpRight size={18}/></a><p className="commerce-note">Choose your email preferences on the signup page.</p></> : <><p>Our email list opens soon. Follow Los Cuts for the latest while we get ready.</p><a className="gold-button" href="https://www.instagram.com/loscuts90/" target="_blank" rel="noopener noreferrer">Follow Los Cuts <ArrowUpRight size={18}/></a></>}
    </section>
    <nav className="commerce-crosslinks" aria-label="CAPOBELLO links"><a href="/items">Shop CAPOBELLO <ArrowUpRight size={16}/></a><a href="/connect">Connect with Los <ArrowUpRight size={16}/></a></nav></div>
    <figure className="commerce-art"><img src="/media/capobello-coming-soon.png" alt="CAPOBELLO men’s grooming, coming soon by Los Cuts" width={1122} height={1402}/><figcaption>Premium grooming. A new chapter.</figcaption></figure>
  </section></main>;
}
