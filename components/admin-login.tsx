'use client';
import {useState,FormEvent} from 'react';
import Link from 'next/link';
import {ShieldCheck} from 'lucide-react';
import {BrandMark} from '@/components/brand';
async function post(path:string,body:object){
 const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});
 const data=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(data.error||data.message||'The request could not be completed.');
 return data;
}
export function SignOut(){
 const [error,setError]=useState('');
 return <div><button className="mc-button mc-secondary" onClick={async()=>{try{await post('/api/auth/sign-out',{});window.location.href='/admin';}catch{setError('Unable to sign out. Please retry.');}}}>Sign out</button>{error&&<p role="alert" className="error">{error}</p>}</div>;
}
export function AdminLogin({kind}:{kind?:'owner'|'invite'}){
 const [error,setError]=useState(''),[pending,setPending]=useState(false),[factor,setFactor]=useState(false),[backup,setBackup]=useState(false),[activated,setActivated]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const f=new FormData(e.currentTarget);setPending(true);setError('');
  try{
   if(kind&&!activated){await post('/api/admin/activate',{kind,name:f.get('name'),email:f.get('email'),password:f.get('password'),code:f.get('code')});setActivated(true);return;}
   if(factor){await post(backup?'/api/auth/two-factor/verify-backup-code':'/api/auth/two-factor/verify-totp',{code:f.get('factor'),trustDevice:false});window.location.href='/admin';return;}
   const data=await post('/api/auth/sign-in/email',{email:f.get('email'),password:f.get('password'),rememberMe:false});
   if(data.twoFactorRedirect){setFactor(true);return;}
   window.location.href='/admin';
  }catch(e){setError(e instanceof Error?e.message:'Sign-in failed.');}
  finally{setPending(false);}
 }
 const activating=Boolean(kind&&!activated);
 return <main className="mc-login"><div className="mc-login-brand"><BrandMark/><span>Inspired Verses International</span><h1>Mission<br/>Control Centre</h1><p>Faithful stewardship. Accountable service.</p></div><form className="mc-login-form" onSubmit={submit} key={factor?'factor':activating?'activate':'login'}><ShieldCheck size={29}/><h2>{activating?(kind==='owner'?'Activate owner account':'Accept staff invitation'):factor?'Verify your identity':'Staff sign in'}</h2><p>{activated?'Account activated. Sign in and enrol your authenticator.':activating?'Use your private activation code.':factor?'Enter a code from your authenticator or recovery codes.':'Authorised ministry personnel only.'}</p>
 {activating&&<><label htmlFor="name">Full name</label><input className="field" name="name" id="name" required maxLength={120} autoComplete="name"/><label htmlFor="code">Private activation code</label><input className="field" name="code" id="code" type="password" required minLength={32} maxLength={512} autoComplete="off"/></>}
 {!factor&&<><label htmlFor="email">Email address</label><input className="field" type="email" id="email" name="email" required maxLength={254} autoComplete="username"/><label htmlFor="password">Password{activating?' (at least 14 characters)':''}</label><input className="field" type="password" id="password" name="password" required minLength={activating?14:1} maxLength={128} autoComplete={activating?'new-password':'current-password'}/></>}
 {factor&&<><label htmlFor="factor">{backup?'Recovery code':'Six-digit authenticator code'}</label><input className="field" name="factor" id="factor" required inputMode={backup?'text':'numeric'} autoComplete="one-time-code" pattern={backup?undefined:'[0-9]{6}'}/><button type="button" className="mc-link" onClick={()=>{setBackup(!backup);setError('');}}>{backup?'Use authenticator instead':'Use recovery code instead'}</button></>}
 <button className="mc-button" type="submit" disabled={pending}>{pending?'Please wait…':activating?'Activate account':factor?'Verify and sign in':'Sign in'}</button>
 {error&&<p className="error" role="alert">{error}</p>}{!factor&&<div className="mc-login-links">{activating?<Link href="/admin">Return to staff sign in</Link>:<><Link href="/admin?activate=invite">Accept invitation</Link><Link href="/admin?activate=owner">First-time owner setup</Link></>}</div>}</form></main>;
}
export function EnrolFactor(){
 const [step,setStep]=useState<'start'|'verify'|'done'>('start'),[secret,setSecret]=useState(''),[codes,setCodes]=useState<string[]>([]),[error,setError]=useState(''),[pending,setPending]=useState(false),[saved,setSaved]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const f=new FormData(e.currentTarget);setPending(true);setError('');
  try{
   if(step==='start'){
    const data=await post('/api/auth/two-factor/enable',{password:f.get('password'),method:'totp'});
    const uri=new URL(data.totpURI);
    setSecret(uri.searchParams.get('secret')||'');setCodes(data.backupCodes||[]);setStep('verify');
   }else{
    await post('/api/auth/two-factor/verify-totp',{code:f.get('code'),trustDevice:false});
    setSecret('');setStep('done');
   }
  }catch(e){setError(e instanceof Error?e.message:'Setup unsuccessful.');}
  finally{setPending(false);}
 }
 return <main className="section"><div className="container"><div className="form-card mc-enrol"><ShieldCheck size={32}/><h2>Protect your account</h2><p>Two-factor authentication is required before you can open ministry records.</p>
 {step==='done'?<><p className="success">Authenticator verified. Sign out and sign in again with your authenticator to finish setup.</p><p>Keep the recovery codes securely stored. They cannot be recovered from this screen after leaving.</p><SignOut/></>:<form onSubmit={submit}>{step==='start'?<><label htmlFor="password">Confirm your password</label><input name="password" id="password" className="field" type="password" required autoComplete="current-password"/></>:<>
 <p>In an authenticator app, choose to add an account with a setup key. Enter the key below using time-based codes.</p><div className="mc-secret">{secret}</div><h3>Recovery codes</h3><p>Save these somewhere private before continuing. Each can be used only once.</p><div className="mc-code-grid">{codes.map(code=><code key={code}>{code}</code>)}</div><label className="checkline"><input type="checkbox" checked={saved} onChange={e=>setSaved(e.target.checked)} required/>I have stored my recovery codes safely.</label><label htmlFor="code">Six-digit authenticator code</label><input name="code" id="code" className="field" pattern="[0-9]{6}" inputMode="numeric" required autoComplete="one-time-code"/></>}
 <button className="mc-button" disabled={pending||step==='verify'&&!saved}>{pending?'Please wait…':step==='start'?'Begin authenticator setup':'Verify setup'}</button>{error&&<p className="error" role="alert">{error}</p>}</form>}
 {step!=='done'&&<div className="actions"><SignOut/></div>}</div></div></main>;
}
export function Reauth(){return <main className="section"><div className="container"><div className="form-card"><h2>Verify your identity</h2><p>Sign out and sign back in using your authenticator to access the Mission Control Centre.</p><SignOut/></div></div></main>;}
