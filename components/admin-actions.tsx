'use client';
import {useState,FormEvent} from 'react';
import {useRouter} from 'next/navigation';
async function action(data:object){const r=await fetch('/api/admin/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const p=await r.json();if(!r.ok)throw Error(p.error||'Update failed');return p;}
export function EnquiryState({id,state}:{id:string;state:string}){
 const [value,setValue]=useState(state),[error,setError]=useState(''),[busy,setBusy]=useState(false);const router=useRouter();
 return <div><select aria-label="Enquiry status" value={value} disabled={busy} onChange={async e=>{const next=e.target.value;setBusy(true);setError('');try{await action({action:'enquiry',id,state:next});setValue(next);router.refresh();}catch{setError('Update failed');}finally{setBusy(false);}}}><option value="new">New</option><option value="reviewed">Reviewed</option><option value="closed">Closed</option></select>{error&&<small role="alert" className="error">{error}</small>}</div>;
}
export function StaffState({id,active}:{id:string;active:boolean}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);const router=useRouter();
 return <div><button className="mc-button mc-secondary" disabled={busy} onClick={async()=>{setError('');setBusy(true);try{await action({action:'staff_state',id,state:!active});router.refresh();}catch(e){setError(e instanceof Error?e.message:'Update failed');}finally{setBusy(false);}}}>{active?'Revoke access':'Restore access'}</button>{error&&<small role="alert" className="error">{error}</small>}</div>;
}
export function InviteStaff(){
 const [code,setCode]=useState(''),[email,setEmail]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);const router=useRouter();
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);setBusy(true);setError('');setCode('');try{const p=await action({action:'invite',email:f.get('email'),role:f.get('role')});setCode(p.code);setEmail(String(f.get('email')));router.refresh();}catch(e){setError(e instanceof Error?e.message:'Invitation failed');}finally{setBusy(false);}}
 return <div className="mc-panel"><h2>Invite a staff member</h2><form className="mc-form" onSubmit={submit}><label>Email address<input className="field" name="email" type="email" required maxLength={254}/></label><label>Role<select className="field" name="role"><option value="finance">Finance officer</option><option value="programmes">Programme officer</option><option value="reviewer">Independent reviewer</option></select></label><button className="mc-button" disabled={busy}>{busy?'Creating…':'Create invitation'}</button></form>{error&&<p role="alert" className="error">{error}</p>}{code&&<div className="notice"><strong>Invitation for {email}</strong><p>Share this one-time code privately with the recipient. They should open the Staff sign-in page and select Accept invitation. The code expires in 24 hours and is not emailed automatically.</p><div className="mc-secret">{code}</div><button className="mc-button mc-secondary" onClick={()=>{navigator.clipboard.writeText(code).catch(()=>{});}}>Copy code</button></div>}</div>;
}

export function RemoveEnquiry({id}:{id:string}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');const router=useRouter();
 return <div><button className="mc-button mc-secondary" disabled={busy} onClick={async()=>{if(!window.confirm('Permanently remove this closed enquiry from the live register? Confirm that it is no longer required for an active partnership, unresolved request or legal obligation.'))return;setBusy(true);setError('');try{await action({action:'enquiry_delete',id,state:'confirmed'});router.refresh();}catch(e){setError(e instanceof Error?e.message:'Removal failed');}finally{setBusy(false);}}}>{busy?'Removing…':'Remove closed record'}</button>{error&&<small role="alert" className="error">{error}</small>}</div>;
}
