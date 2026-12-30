'use client';
import {useState} from 'react';
export function AdminLogin(){
 const [error,setError]=useState(''),[pending,setPending]=useState(false);
 return <form className="form-card" onSubmit={async e=>{
 e.preventDefault(); const f=new FormData(e.currentTarget);setPending(true);setError('');
 try{const r=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:f.get('key')})});const data=await r.json();if(!r.ok)throw Error(data.error||'Sign-in failed');window.location.reload();}
 catch(e){setError(e instanceof Error?e.message:'Sign-in failed');setPending(false);}
 }}><h2>Administration</h2><p>Authorised ministry personnel only.</p><label htmlFor="key">Administrator access key</label><input id="key" name="key" type="password" autoComplete="current-password" className="field" required maxLength={512}/><button type="submit" className="btn" disabled={pending}>{pending?'Signing in…':'Sign in'}</button>{error&&<p role="alert" className="error">{error}</p>}</form>
}
