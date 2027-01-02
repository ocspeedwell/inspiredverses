'use client';
import {useEffect,useState,useRef} from 'react';
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import {ANALYTICS_PREF,ANALYTICS_SESSION,ANALYTICS_CHANGE,isAnalyticsPath,trafficSource} from '@/lib/analytics-shared';
type Preference='allow'|'decline'|'unset';
function protectedChoice(){
 const n=navigator as Navigator&{globalPrivacyControl?:boolean};
 return n.globalPrivacyControl===true||n.doNotTrack==='1';
}
function readChoice():Preference {
 if(protectedChoice())return 'decline';
 try{const p=localStorage.getItem(ANALYTICS_PREF);return p==='allow'||p==='decline'?p:'unset';}catch{return 'decline';}
}
function choose(p:'allow'|'decline'){
 try{localStorage.setItem(ANALYTICS_PREF,p);if(p==='decline')sessionStorage.removeItem(ANALYTICS_SESSION);}catch{}
 window.dispatchEvent(new Event(ANALYTICS_CHANGE));
}
function useChoice(){
 const [choice,setChoice]=useState<Preference|null>(null);
 useEffect(()=>{const sync=()=>setChoice(readChoice());sync();window.addEventListener(ANALYTICS_CHANGE,sync);window.addEventListener('storage',sync);return()=>{window.removeEventListener(ANALYTICS_CHANGE,sync);window.removeEventListener('storage',sync);};},[]);
 return choice;
}
export function WebsiteAnalytics(){
 const pathname=usePathname(),choice=useChoice(),last=useRef('');
 const path=pathname||'';
 useEffect(()=>{
  if(choice!=='allow'||!isAnalyticsPath(path)){last.current='';return;}
  if(last.current===path)return;
  try{
   let session=sessionStorage.getItem(ANALYTICS_SESSION);
   if(!session){session=crypto.randomUUID();sessionStorage.setItem(ANALYTICS_SESSION,session);}
   last.current=path;
   const send=()=>{void fetch('/api/analytics/view',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path,session,source:trafficSource(document.referrer),partnerIntent:path==='/contact'&&['Partner with a project','Missionary sponsorship','Monthly giving'].includes(new URLSearchParams(location.search).get('interest')||'')}),credentials:'omit',keepalive:true}).catch(()=>{});};
   if(document.visibilityState==='visible')send();else{const visible=()=>{if(document.visibilityState==='visible'){document.removeEventListener('visibilitychange',visible);send();}};document.addEventListener('visibilitychange',visible);return()=>{document.removeEventListener('visibilitychange',visible);last.current='';};}
  }catch{}
 },[choice,path]);
 if(choice!=='unset'||!isAnalyticsPath(path))return null;
 return <aside className="ivi-analytics-notice" aria-label="Optional website analytics"><div className="container ivi-analytics-notice-inner"><p>Help us improve Inspired Verses with optional aggregate analytics. <Link href="/privacy">Privacy information</Link></p><div><button type="button" className="ivi-analytics-choice" onClick={()=>choose('decline')}>No thanks</button><button type="button" className="ivi-analytics-choice primary" onClick={()=>choose('allow')}>Allow analytics</button></div></div></aside>;
}
export function AnalyticsPreferences(){
 const choice=useChoice();
 return <div className="ivi-analytics-preferences"><p role="status">{choice==='allow'?'Optional analytics are enabled.':choice==='decline'?'Optional analytics are disabled.':'No analytics permission has been given.'}</p><button type="button" className="btn outline" onClick={()=>choose('decline')}>Disable analytics</button> <button type="button" className="btn" onClick={()=>choose('allow')} disabled={choice===null||(typeof navigator!=='undefined'&&protectedChoice())}>Allow analytics</button></div>;
}
