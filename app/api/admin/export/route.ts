import {NextRequest,NextResponse} from 'next/server';
import {currentStaff,canFinance,projects} from '@/lib/admin';
import {staffDb} from '@/lib/staff-db';
export const runtime='nodejs';
const cell=(value:unknown)=>{
 let s=String(value??'');
 if(/^[=+\-@\t\r\n]/.test(s)||/^\s+[=+\-@]/.test(s))s="'"+s;
 return '"'+s.replace(/"/g,'""')+'"';
};
export async function GET(req:NextRequest){
 try{
  const actor=await currentStaff();
  if(!actor?.mfaReady)return new NextResponse(null,{status:401});
  if(!canFinance(actor.role))return new NextResponse(null,{status:403});
  const mode=req.nextUrl.searchParams.get('mode')==='live'?'live':'test';
  const db=staffDb();
  const r=await db.query('SELECT reference,project,amount_minor,status,anonymous,created_at,verified_at,provider_fee_minor FROM giving_intents WHERE mode=$1 ORDER BY created_at DESC LIMIT 10000',[mode]);
  await db.query("INSERT INTO staff_audit(actor_id,action,target,detail) VALUES($1,'donation_export',$2,$3)",[actor.id,mode,String(r.rowCount)]);
  const csv=[['Reference','Project','Amount NGN','Status','Anonymous','Created','Verified','Gateway fee NGN'],...r.rows.map(x=>[x.reference,projects[x.project]||x.project,(Number(x.amount_minor)/100).toFixed(2),x.status,x.anonymous?'Yes':'No',new Date(x.created_at).toISOString(),x.verified_at?new Date(x.verified_at).toISOString():'',x.provider_fee_minor==null?'':(Number(x.provider_fee_minor)/100).toFixed(2)])].map(x=>x.map(cell).join(',')).join('\r\n');
  return new NextResponse(csv,{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="inspired-verses-${mode}-donations.csv"`,'Cache-Control':'no-store'}});
 }catch{return new NextResponse(null,{status:503});}
}
