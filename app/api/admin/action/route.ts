import {NextRequest,NextResponse} from 'next/server';
import {randomBytes,createHash} from 'node:crypto';
import {currentStaff,canEnquiries} from '@/lib/admin';
import {adminOrigin} from '@/lib/auth';
import {staffDb} from '@/lib/staff-db';
export const runtime='nodejs';
const fail=(status:number,error:string)=>NextResponse.json({error},{status});
export async function POST(req:NextRequest){
 if(req.headers.get('origin')!==adminOrigin())return fail(403,'Invalid origin');
 try{
  const actor=await currentStaff();
  if(!actor?.mfaReady)return fail(401,'Sign in with two-factor authentication.');
  const {action,id,state,email,role}=await req.json();
  const db=staffDb();
  if(action==='enquiry'){
   if(!canEnquiries(actor.role))return fail(403,'Permission denied');
   if(typeof id!=='string'||!(/^[a-f0-9-]{36}$/i.test(id))||!['new','reviewed','closed'].includes(state))return fail(400,'Invalid enquiry update');
   const result=await db.query(`WITH changed AS (UPDATE ministry_enquiries SET state=$1 WHERE id=$2 RETURNING id)
     INSERT INTO staff_audit(actor_id,action,target,detail) SELECT $3,'enquiry_state',id::text,$1 FROM changed RETURNING id`,[state,id,actor.id]);
   if(!result.rowCount)return fail(404,'Enquiry not found');
   return NextResponse.json({ok:true});
  }
  if(actor.role!=='owner')return fail(403,'Owner access required');
  if(action==='enquiry_delete'){
   if(typeof id!=='string'||!(/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id))||state!=='confirmed')return fail(400,'Confirm removal of a closed enquiry.');
   const result=await db.query(`WITH removed AS (DELETE FROM ministry_enquiries WHERE id=$1 AND state='closed' RETURNING id)
     INSERT INTO staff_audit(actor_id,action,target,detail) SELECT $2,'enquiry_removed',id::text,'Closed record removed following owner review' FROM removed RETURNING id`,[id,actor.id]);
   if(!result.rowCount)return fail(409,'Only closed enquiries can be removed.');
   return NextResponse.json({ok:true});
  }
  if(action==='invite'){
   if(typeof email!=='string'||email.length>254||!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))||!['finance','programmes','reviewer'].includes(role))return fail(400,'Enter a valid email and role');
   const e=email.toLowerCase(),code=randomBytes(32).toString('base64url'),hash=createHash('sha256').update(code).digest('hex');
   const result=await db.query(`WITH created AS (
     INSERT INTO staff_invitations(email,role,token_hash,invited_by,expires_at) SELECT $1,$2,$3,$4,now()+interval '24 hours'
      WHERE NOT EXISTS(SELECT 1 FROM staff_access WHERE email=$1) AND NOT EXISTS(SELECT 1 FROM "user" WHERE email=$1)
     ON CONFLICT(email) DO UPDATE SET role=excluded.role,token_hash=excluded.token_hash,invited_by=excluded.invited_by,created_at=now(),expires_at=excluded.expires_at,claimed_at=NULL
      WHERE staff_invitations.claimed_at IS NULL RETURNING email)
    INSERT INTO staff_audit(actor_id,action,target,detail) SELECT $4,'invite_created',email,$2 FROM created RETURNING id`,[e,role,hash,actor.id]);
   if(!result.rowCount)return fail(409,'An account already exists for that email.');
   return NextResponse.json({ok:true,code},{headers:{'Cache-Control':'no-store'}});
  }
  if(action==='staff_state'){
   if(typeof id!=='string'||id.length>128||typeof state!=='boolean')return fail(400,'Invalid staff update');
   const result=await db.query(`WITH changed AS (UPDATE staff_access SET active=$1 WHERE user_id=$2 AND role<>'owner' RETURNING user_id),
     ended AS (DELETE FROM "session" WHERE "userId" IN (SELECT user_id FROM changed) RETURNING id)
     INSERT INTO staff_audit(actor_id,action,target,detail) SELECT $3,'staff_access',user_id,$4 FROM changed RETURNING id`,[state,id,actor.id,state?'enabled':'revoked']);
   if(!result.rowCount)return fail(404,'Staff account not found');
   return NextResponse.json({ok:true});
  }
  return fail(400,'Unknown action');
 }catch{return fail(503,'The requested update could not be completed.');}
}
