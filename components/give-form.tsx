'use client';
import {useState} from 'react';
import Link from 'next/link';
import {projects} from '@/lib/content';
import {Heart,LockKeyhole,ArrowRight} from 'lucide-react';
const amounts=[5000,10000,25000,50000,100000,250000];
const money=(n:number)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(n);
export function GiveForm({initialProject='general',testEnabled=false}:{initialProject?:string,testEnabled?:boolean}){
  const [amount,setAmount]=useState(10000),[project,setProject]=useState(initialProject),[frequency,setFrequency]=useState('once'),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();setError('');setBusy(true);
    const form=new FormData(e.currentTarget);
    try{
      const r=await fetch('/api/donations/initialize',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        amount,currency:'NGN',project,frequency,email:form.get('email'),name:form.get('name'),anonymous:form.get('anonymous')==='on',consent:form.get('consent')==='on'
      })});
      const j=await r.json();if(!r.ok||!j.authorization_url)throw new Error(j.error||'Unable to start checkout');
      window.location.assign(j.authorization_url);
    }catch(e){setError(e instanceof Error?e.message:'Checkout unavailable');setBusy(false);}
  }
  return <form className="form-card" onSubmit={submit}><h2>Make a difference</h2><p>Choose the cause closest to your heart.</p>
  <label htmlFor="project">I would like to support</label><select id="project" className="field" value={project} onChange={e=>setProject(e.target.value)}><option value="general">Where most needed</option>{projects.map(p=><option key={p.slug} value={p.slug}>{p.name}</option>)}</select>
  <label>Giving frequency</label><div className="choice-row">{[['once','One-time gift'],['monthly','Monthly sponsorship']].map(([v,label])=><button key={v} className={'choice '+(frequency===v?'selected':'')} type="button" aria-pressed={frequency===v} onClick={()=>setFrequency(v)}>{label}</button>)}</div>
  <label>Choose your gift (NGN)</label><div className="choice-row">{amounts.map(n=><button key={n} className={'choice '+(amount===n?'selected':'')} type="button" aria-pressed={amount===n} onClick={()=>setAmount(n)}>{money(n)}</button>)}</div>
  <label htmlFor="amount">Or enter an amount</label><input className="field" type="number" id="amount" min={1000} max={10000000} step={1} required value={amount||''} onChange={e=>setAmount(Number(e.target.value))}/>
  {testEnabled&&frequency==='once'?<><p className="notice">Test checkout only. No live payments are accepted.</p><label htmlFor="name">Full name</label><input className="field" id="name" name="name" minLength={2} maxLength={160} required/><label htmlFor="email">Email address</label><input className="field" type="email" id="email" name="email" maxLength={254} required/><label className="checkline"><input type="checkbox" name="anonymous"/> Keep my name private in any future public acknowledgements</label><label className="checkline"><input type="checkbox" name="consent" required/> I have read the <Link href="/privacy">privacy information</Link> and consent to processing my test transaction.</label><button className="btn" type="submit" disabled={busy}><LockKeyhole size={16}/>{busy?'Opening checkout…':'Try test checkout: '+money(amount)}</button></>:<><p className="notice">{frequency==='monthly'?'Register your interest in ongoing sponsorship. No automatic charge is taken.':'Online giving is not open yet. You can register your interest in supporting the mission.'}</p><Link className="btn" href={'/contact?interest='+encodeURIComponent(frequency==='monthly'?'Monthly giving':'Partner with a project')+'&project='+encodeURIComponent(project)+'&amount='+amount}><Heart size={16}/> Register interest <ArrowRight size={16}/></Link></>}
  {error&&<p className="error" role="alert">{error}</p>}<p className="fineprint">Donations are voluntary. No tax-deductibility claim is made. <Link href="/stewardship">Our approach to stewardship.</Link></p></form>;
}
