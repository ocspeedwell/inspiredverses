'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
export function DonationStatus(){
 const [status,setStatus]=useState('Checking transaction status…'),[reference,setReference]=useState(''),[verified,setVerified]=useState(false),[amount,setAmount]=useState(0);
 useEffect(()=>{const p=new URLSearchParams(window.location.search),r=p.get('reference')||p.get('trxref')||'';setReference(r);if(!r){setStatus('No payment reference was provided.');return}
 fetch('/api/donations/verify?reference='+encodeURIComponent(r),{cache:'no-store'}).then(x=>x.json()).then(j=>{if(j.verified&&j.mode==='test'){setVerified(true);setAmount(Number(j.amountMinor)/100);setStatus('Your test transaction has been verified. No live donation was collected.')}else setStatus('A successful transaction has not been confirmed. Keep your reference and try again later.');}).catch(()=>setStatus('Verification is temporarily unavailable. Please keep your reference.'));},[]);
 return <div className="form-card"><h2>{verified?'Test transaction verified':'Transaction status'}</h2><p role="status">{status}</p>{verified&&<p className="price">₦{amount.toLocaleString('en-NG')}</p>}{reference&&<p style={{overflowWrap:'anywhere'}}>Reference: <strong>{reference}</strong></p>}<Link className="btn outline" href="/">Return home</Link></div>;
}
