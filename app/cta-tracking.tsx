'use client';
import {useEffect} from 'react';
const keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
export function CtaTracking(){useEffect(()=>{
 const params=new URLSearchParams(location.search);
 const campaign=Object.fromEntries(keys.flatMap(k=>params.get(k)?[[k,params.get(k)!.slice(0,160)]]:[]));
 // Adapter only: an installed analytics provider can consume these events.
 // No analytics endpoint, identifiers, cookies, or local storage are created here.
 const click=(event:MouseEvent)=>{
  const target=event.target instanceof Element?event.target.closest<HTMLElement>('[data-cta]'):null;
  if(!target)return;
  if(target instanceof HTMLAnchorElement){
   const url=new URL(target.href,location.origin);
   if(url.origin===location.origin){for(const [key,value] of Object.entries(campaign))url.searchParams.set(key,value);target.href=url.href;}
  }
  const detail={event:'los_cuts_cta',cta:target.dataset.cta,page:location.pathname,...campaign};
  const layer=(window as Window & {dataLayer?:unknown[]}).dataLayer;
  if(Array.isArray(layer))layer.push(detail);
  window.dispatchEvent(new CustomEvent('los-cuts:cta',{detail}));
 };
 document.addEventListener('click',click);return()=>document.removeEventListener('click',click);
 },[]);return null;}
