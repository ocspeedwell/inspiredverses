import 'server-only';
import {db} from './db';
import {createHmac, timingSafeEqual} from 'node:crypto';

export function isTestCheckoutReady(){
  return process.env.NEXT_PUBLIC_DONATIONS_ENABLED === 'true' &&
    process.env.PAYSTACK_SECRET_KEY?.startsWith('sk_test_') === true &&
    Boolean(process.env.DATABASE_URL && process.env.NEXT_PUBLIC_SITE_URL && (process.env.RATE_LIMIT_SALT?.length || 0) >= 32);
}
export function validReference(ref: string) {return /^ivi-[a-f0-9]{32}$/.test(ref);}
async function provider(path: string, init: RequestInit = {}): Promise<Record<string,unknown>> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret?.startsWith('sk_test_')) throw new Error('Test checkout is not configured');
  const res = await fetch('https://api.paystack.co'+path, {
    ...init, cache:'no-store', signal:AbortSignal.timeout(10000),
    headers:{'Authorization':'Bearer '+secret,'Content-Type':'application/json'}
  });
  const json = await res.json();
  if (!res.ok || json.status !== true || !json.data || typeof json.data !== 'object') throw new Error('Payment provider unavailable');
  return json.data;
}
export async function createCheckout(reference: string, email: string, amount: number, project: string){
  const callback = new URL('/give/complete',process.env.NEXT_PUBLIC_SITE_URL);
  if(callback.protocol !== 'https:' && callback.hostname !== 'localhost') throw new Error('Invalid callback');
  const result = await provider('/transaction/initialize',{method:'POST',body:JSON.stringify({
    email, amount, currency:'NGN', reference, callback_url:callback.toString(),
    metadata:{project,type:'inspired-verses-donation'}
  })});
  const checkout = new URL(String(result.authorization_url));
  if(checkout.protocol!=='https:' || checkout.hostname!=='checkout.paystack.com' || result.reference!==reference) throw new Error('Invalid checkout');
  return checkout.href;
}
export async function verifyDonation(reference: string){
  if (!validReference(reference)) return null;
  const sql = db();
  const rows = await sql`SELECT reference,amount_minor,currency,mode,donor_email,status FROM giving_intents WHERE reference=${reference}`;
  if(!rows.length || rows[0].mode !== 'test') return null;
  const intent=rows[0];
  // Always use the provider API rather than trusting callback parameters or event data.
  const result=await provider('/transaction/verify/'+encodeURIComponent(reference));
  const customer=result.customer as {email?:string}|undefined;
  if(result.status!=='success') return {verified:false,status:'pending',reference};
  if(result.reference!==reference || result.currency!==intent.currency || Number(result.amount)!==Number(intent.amount_minor)
    || result.domain!==intent.mode || customer?.email?.toLowerCase()!==String(intent.donor_email).toLowerCase()
    || !/^\d+$/.test(String(result.id))) throw new Error('Provider transaction mismatch');
  const fee=typeof result.fees==='number' && Number.isSafeInteger(result.fees) && result.fees>=0 ? result.fees : null;
  const updated=await sql`UPDATE giving_intents SET status='verified',provider_transaction_id=${String(result.id)},
    provider_fee_minor=${fee},verified_at=COALESCE(verified_at,now())
    WHERE reference=${reference} AND (provider_transaction_id IS NULL OR provider_transaction_id=${String(result.id)})
    RETURNING reference,amount_minor,currency,mode`;
  if(!updated.length) throw new Error('Payment already associated with another transaction');
  return {verified:true,status:'verified',reference,amountMinor:Number(updated[0].amount_minor),currency:'NGN',mode:'test'};
}
export function verifyWebhook(raw: Buffer, headers: Headers) {
  const modern=headers.get('paystack-signature');
  const modernSecret=process.env.PAYSTACK_WEBHOOK_SECRET;
  const matches=(digest:Buffer,hex:string)=>/^[0-9a-f]{128}$/.test(hex)&&timingSafeEqual(digest,Buffer.from(hex,'hex'));
  if(modern && modernSecret) {
    const parts=modern.split(',').map(s=>s.trim());
    const times=parts.filter(p=>p.startsWith('t='));
    if(times.length!==1) return false;
    const ts=times[0].slice(2);
    if(!/^\d+$/.test(ts)||Math.abs(Date.now()/1000-Number(ts))>300) return false;
    const expected=createHmac('sha512',modernSecret).update(ts+'.').update(raw).digest();
    return parts.filter(p=>p.startsWith('v1=')).some(p=>{const i=p.indexOf(':');return i>=0&&matches(expected,p.slice(i+1));});
  }
  if(modernSecret) return false;
  const key=process.env.PAYSTACK_SECRET_KEY;
  return Boolean(key?.startsWith('sk_test_') && matches(createHmac('sha512',key).update(raw).digest(),headers.get('x-paystack-signature')||''));
}
