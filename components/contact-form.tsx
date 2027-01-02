'use client';
import {useState} from 'react';
import Link from 'next/link';
const interests=['Volunteer','Partner with a project','Missionary sponsorship','Monthly giving','Books and events','Share a testimony','General enquiry'];
export function ContactForm({initialInterest='General enquiry',initialMessage='',enabled=false}:{initialInterest?:string,initialMessage?:string,enabled?:boolean}){
 const [status,setStatus]=useState(''),[busy,setBusy]=useState(false),[success,setSuccess]=useState(false);
 async function handle(e:React.FormEvent<HTMLFormElement>){
   e.preventDefault();if(!enabled)return;
   const form=e.currentTarget,data=new FormData(form);setBusy(true);setStatus('');
   try{
      const res=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:data.get('name'),email:data.get('email'),interest:data.get('interest'),message:data.get('message'),website:data.get('website'),consent:data.get('consent')==='on'})});
      const result=await res.json();if(!res.ok)throw new Error(result.error||'Unable to submit');setSuccess(true);setStatus('Thank you. Your enquiry has been saved for our team to review.');form.reset();
   }catch(e){setSuccess(false);setStatus(e instanceof Error?e.message:'Please try again.');}finally{setBusy(false);}
 }
 return <form className="form-card" style={{width:"100%"}} onSubmit={handle}><h2>Let's connect</h2>{!enabled&&<p className="notice">Our enquiry service is being prepared. No information will be submitted until it opens.</p>}<label htmlFor="name">Full name</label><input id="name" name="name" className="field" required minLength={2} maxLength={120}/><label htmlFor="email">Email address</label><input id="email" name="email" type="email" className="field" required maxLength={254}/><label htmlFor="interest">I would like to</label><select name="interest" id="interest" className="field" defaultValue={interests.includes(initialInterest)?initialInterest:'General enquiry'}>{interests.map(i=><option key={i}>{i}</option>)}</select><label htmlFor="message">Message</label><p className="fineprint" style={{marginTop:0,marginBottom:8}}>Tell us about your interest. Do not include bank details, passwords, medical information or private information about beneficiaries.</p><textarea id="message" name="message" className="field" required maxLength={3000} defaultValue={initialMessage}/><div hidden><label htmlFor="website">Leave blank</label><input id="website" name="website" tabIndex={-1} autoComplete="off"/></div><label className="checkline"><input type="checkbox" name="consent" required/> I consent to my details being used to respond to this enquiry. This is not a financial pledge or subscription. <Link href="/privacy">Privacy information</Link></label><button className="btn" type="submit" disabled={busy||!enabled}>{busy?'Sending…':enabled?'Send enquiry':'Enquiries opening soon'}</button>{status&&<p role="status" className={success?'success':'error'}>{status}</p>}</form>;
}
