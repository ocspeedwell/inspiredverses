import {NextRequest,NextResponse} from 'next/server';
import {currentStaff,canEnquiries} from '@/lib/admin';
import {adminOrigin} from '@/lib/auth';
import {staffDb} from '@/lib/staff-db';
import {categories,stages,causes,currencies,cadences,uuid} from '@/lib/supporter-options';
export const runtime='nodejs';
const fail=(status:number,error:string)=>NextResponse.json({error},{status});
const choice=(o:object,v:unknown)=>typeof v==='string'&&Object.hasOwn(o,v);
const clean=(v:unknown)=>typeof v==='string'?v.trim():'';
export async function POST(req:NextRequest){
 if(req.headers.get('origin')!==adminOrigin())return fail(403,'Invalid origin');
 try{
  const actor=await currentStaff();
  if(!actor?.mfaReady)return fail(401,'Sign in with two-factor authentication.');
  if(!canEnquiries(actor.role))return fail(403,'Permission denied');
  const raw=await req.text();if(raw.length>12000)return fail(413,'Request too large');
  const p=JSON.parse(raw),db=staffDb();
  if(p.action==='note'){
   const note=clean(p.note);if(!uuid(p.id)||!note||note.length>2000)return fail(400,'Enter a note of up to 2,000 characters.');
   const result=await db.query(`WITH changed AS (UPDATE ministry_supporters SET updated_at=now() WHERE id=$1 RETURNING id), added AS (INSERT INTO supporter_notes(supporter_id,actor_id,note) SELECT id,$2,$3 FROM changed RETURNING supporter_id) INSERT INTO staff_audit(actor_id,action,target,detail) SELECT $2,'supporter_note',supporter_id::text,'Follow-up note added' FROM added RETURNING target`,[p.id,actor.id,note]);
   return result.rowCount?NextResponse.json({ok:true}):fail(404,'Supporter not found');
  }
  if(p.action==='remove'){
   if(actor.role!=='owner')return fail(403,'Owner access required');
   if(!uuid(p.id)||p.confirmed!==true)return fail(400,'Confirm removal.');
   const result=await db.query(`WITH removed AS (DELETE FROM ministry_supporters WHERE id=$1 AND stage='closed' RETURNING id) INSERT INTO staff_audit(actor_id,action,target,detail) SELECT $2,'supporter_removed',id::text,'Closed record removed following owner review' FROM removed RETURNING target`,[p.id,actor.id]);
   return result.rowCount?NextResponse.json({ok:true}):fail(409,'Only closed records can be removed.');
  }
  if(!['create','update'].includes(p.action))return fail(400,'Unknown action');
  let name=clean(p.name),email=clean(p.email).toLowerCase();const organisation=clean(p.organisation),amount=clean(p.amount),follow=clean(p.follow_up);
  const source=p.source||null;if(source!==null&&!uuid(source))return fail(400,'Invalid enquiry reference');
  if(p.action==='create'&&source){
   const r=await db.query('SELECT name,email FROM ministry_enquiries WHERE id=$1',[source]);
   if(!r.rowCount)return fail(404,'Enquiry not found');
   name=r.rows[0].name;email=r.rows[0].email;
  }
  if(!name||name.length>160||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||organisation.length>160||!choice(categories,p.category)||!choice(causes,p.project)||!choice(stages,p.stage)||!choice(currencies,p.currency)||!choice(cadences,p.cadence))return fail(400,'Check the contact details and selections.');
  if(amount&&(!/^\d{1,10}(\.\d{1,2})?$/.test(amount)||Number(amount)<=0))return fail(400,'Enter a positive proposed amount with up to two decimal places.');
  if(follow&&(!/^\d{4}-\d{2}-\d{2}$/.test(follow)||!Number.isFinite(Date.parse(follow))||new Date(follow).toISOString().slice(0,10)!==follow))return fail(400,'Enter a valid follow-up date.');
  const values=[name,email,organisation,p.category,p.project,p.stage,amount||null,p.currency,p.cadence,follow||null];
  let result;
  if(p.action==='create'){
   result=await db.query(`WITH changed AS (INSERT INTO ministry_supporters(name,email,organisation,category,project,stage,amount,currency,cadence,follow_up,source_enquiry_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id) INSERT INTO staff_audit(actor_id,action,target,detail) SELECT $12,'supporter_created',id::text,'Prospect recorded' FROM changed RETURNING target`,[...values,source,actor.id]);
  }else{
   if(!uuid(p.id))return fail(400,'Invalid supporter reference');
   result=await db.query(`WITH changed AS (UPDATE ministry_supporters SET name=$1,email=$2,organisation=$3,category=$4,project=$5,stage=$6,amount=$7,currency=$8,cadence=$9,follow_up=$10,updated_at=now() WHERE id=$11 RETURNING id) INSERT INTO staff_audit(actor_id,action,target,detail) SELECT $12,'supporter_updated',id::text,'Prospect updated' FROM changed RETURNING target`,[...values,p.id,actor.id]);
  }
  return result.rowCount?NextResponse.json({ok:true,id:result.rows[0].target}):fail(404,'Supporter not found');
 }catch(e){if((e as {code?:string})?.code==='23505')return fail(409,'This enquiry has already been converted. Return to the supporter register.');return fail(503,'The supporter update could not be completed.');}
}
