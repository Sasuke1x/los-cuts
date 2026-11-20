 'use client';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { recommendedTools } from '../../content/recommended-tools';
const categories = ['All tools','Barber tools','Replacement blades','Mobile gear','Grooming & styling'];
export default function ToolsCatalog(){
 const [category,setCategory]=useState('All tools');
 const featured=recommendedTools[0];
 const products=recommendedTools.slice(1).filter(p=>category==='All tools'||p.category===category);
 return <>
 {(category==='All tools'||category==='Barber tools')&&<article className="tool-featured"><div><p className="tools-kicker">USED BY LOS</p><h2>{featured.name}</h2><p>{featured.color}</p><p className="tool-color-note">Shown: white SC421W. The Amazon link opens the black SC403B model.</p><a className="gold-button" href={featured.href} target="_blank" rel="sponsored noopener noreferrer">View black model on Amazon (paid link) <ArrowUpRight size={16}/></a></div><img src={featured.image} alt="White StyleCraft Saber SC421W trimmer" width={400} height={400}/></article>}
 <div className="tools-filters" role="group" aria-label="Filter tools by category">{categories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
 <p className="tools-count" role="status">{products.length+((category==='All tools'||category==='Barber tools')?1:0)} tools · {category}</p>
 <div className="tools-grid">{products.map(p=><article className="tool-card" key={p.id}><img src={p.image} alt={`${p.name}, ${p.color}`} width={400} height={400} loading="lazy"/><div><p className="tool-category">{p.category}</p><h2>{p.name}</h2><p>{p.color}</p><a href={p.href} target="_blank" rel="sponsored noopener noreferrer">View on Amazon (paid link) <ArrowUpRight size={15}/></a></div></article>)}</div>
 <footer className="tools-footer"><a href="/items">Shop CAPOBELLO <ArrowUpRight size={16}/></a><a href="/connect">Connect with Los <ArrowUpRight size={16}/></a></footer>
 </>;
}
