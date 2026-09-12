'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowUpRight,MessageCircle} from 'lucide-react';
import {BOOKSY,PHONE} from '../booking';

// Preserve Booksy's own interface across route visits; do not reinitialize its script.
let widget:HTMLDivElement|null=null;
export default function Book(){
 const mount=useRef<HTMLDivElement>(null);
 const [state,setState]=useState('Loading Booksy’s booking window…');
 useEffect(()=>{
  if(!mount.current)return;
  if(!widget){
   widget=document.createElement('div');
   const script=document.createElement('script');
   script.src='https://booksy.com/widget/code.js?id=465807&country=us&lang=en-US&mode=inline';
   script.async=true;
   widget.appendChild(script);
  }
  const current=widget;
  const labelFrame=()=>{const frame=current.querySelector('iframe');if(frame){frame.title='Book an appointment with Carlos through Booksy';setState('Choose a service below to see current prices and availability.')}};
  const observer=new MutationObserver(labelFrame);
  observer.observe(current,{childList:true,subtree:true});
  mount.current.appendChild(current);labelFrame();
  const timeout=window.setTimeout(()=>{if(!current.querySelector('iframe'))setState('Booksy is taking longer than expected. You can open it directly below.');},12000);
  return()=>{observer.disconnect();clearTimeout(timeout);current.remove();};
 },[]);
 return <main className="booking-page"><div className="booking-shell"><a className="connect-back" href="/"><ArrowLeft size={16}/> Back to Los Cuts</a><div className="booking-heading"><p className="kicker">YOUR NEXT FRESH CUT</p><h1>Make time for yourself.</h1><p>Mobile or in the shop. Your service, your time, booked with Carlos through Booksy.</p></div><div className="booking-address"><MessageCircle size={20}/><p><strong>Booking a mobile visit?</strong> Confirm your service address and travel arrangements with Carlos.</p><a href={`sms:+${PHONE}`}>Text Carlos <ArrowUpRight size={15}/></a></div><p className="widget-status" role="status">{state}</p><div className="booksy-mount" ref={mount}/><div className="booking-fallback"><p>Having trouble with the booking window?</p><a href={BOOKSY} className="outline-button">Open directly in Booksy <ArrowUpRight size={16}/></a><small>Bookings, availability, payments, and confirmations are handled by Booksy. Some account or payment steps may open Booksy separately.</small></div><a href="/connect" className="text-link">Questions? Connect with Carlos <ArrowUpRight size={16}/></a></div></main>
}
