import 'server-only';
import {createHmac,createHash,timingSafeEqual} from 'node:crypto';
import {cookies} from 'next/headers';
export const cookieName='ivi_admin';
export function adminConfigured() {
  return Boolean(process.env.DATABASE_URL && (process.env.RATE_LIMIT_SALT?.length || 0)>=32 && process.env.ADMIN_ACCESS_SECRET && process.env.ADMIN_ACCESS_SECRET.length>=32 && process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length>=32);
}
const digest=(s:string)=>createHash('sha256').update(s).digest();
export function checkAdminKey(key:string) {
  return adminConfigured() && timingSafeEqual(digest(key),digest(process.env.ADMIN_ACCESS_SECRET!));
}
function sign(payload:string){return createHmac('sha256',process.env.ADMIN_SESSION_SECRET!).update(payload).digest('hex');}
export function adminSession(){
  if(!adminConfigured())throw new Error('Admin unavailable');
  const expiry=String(Math.floor(Date.now()/1000)+60*60*4);
  return expiry+'.'+sign(expiry);
}
export async function isAdmin(){
  if(!adminConfigured())return false;
  const token=(await cookies()).get(cookieName)?.value||'';
  const [expiry,signature,...rest]=token.split('.');
  if(rest.length||!/^\d{10}$/.test(expiry)||!signature||!(/^[a-f0-9]{64}$/.test(signature))||Number(expiry)<Date.now()/1000||Number(expiry)>Date.now()/1000+14401)return false;
  return timingSafeEqual(Buffer.from(sign(expiry),'hex'),Buffer.from(signature,'hex'));
}
