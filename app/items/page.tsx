import type { Metadata } from 'next';
import { ArrowUpRight, Droplets, Sparkles, Waves } from 'lucide-react';
import { commerceLinks } from '../../lib/commerce';
import '../commerce.css';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Shop CAPOBELLO | Los Cuts', description: 'The CAPOBELLO 3-Piece Styling Kit: sea salt spray, texture powder, and a styling comb.', alternates: {canonical:'https://www.loscuts.com/items'} };
export default function Items() {
  const {kit} = commerceLinks();
  return <main className="commerce-page">
    <section className="commerce-hero">
      <div className="commerce-copy">
        <p className="commerce-kicker">CAPOBELLO™ · BY LOS CUTS</p>
        <h1>Style like<br/><em>a boss.</em></h1>
        <p className="commerce-lead">Three essentials. One finishing touch.</p>
        <div className="commerce-kit">
          <h2>3-Piece Styling Kit</h2><p className="commerce-price">$34.99 <span>USD · Online</span></p>
          <p>250 mL sea salt spray, texture powder, and a styling comb.</p>
          <p className="commerce-note">Shipping charged separately at checkout.</p>
          {kit ? <a className="gold-button" href={kit}>Shop the kit <ArrowUpRight size={18}/></a> : <><button className="gold-button" disabled>Coming soon</button><p className="commerce-note">Online ordering opens soon.</p></>}
        </div>
      </div>
      <figure className="commerce-art"><img src="/media/capobello-coming-soon.png" alt="CAPOBELLO coming-soon artwork with a shadowed spray bottle and comb" width={1122} height={1402}/><figcaption>A first look. Final product photography coming soon.</figcaption></figure>
    </section>
    <section className="commerce-contents" aria-labelledby="inside-kit"><p className="commerce-kicker">THE DAILY LINEUP</p><h2 id="inside-kit">Inside the kit.</h2><div className="commerce-components">
      {[{name:'Sea salt spray',detail:'250 mL · Your styling routine starts here.',Icon:Droplets},{name:'Texture powder',detail:'The next step in your styling lineup.',Icon:Sparkles},{name:'Styling comb',detail:'Bring the look together.',Icon:Waves}].map(({name,detail,Icon})=><article key={name}><Icon size={30}/><h3>{name}</h3><p>{detail}</p></article>)}
    </div></section>
    <div className="commerce-bottom"><h2>Be here for what’s next.</h2><a href="/capobello">Get first dibs <ArrowUpRight size={17}/></a><a href="/connect">Connect with Los <ArrowUpRight size={17}/></a></div>
  </main>;
}
