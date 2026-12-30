import {NextRequest,NextResponse} from 'next/server';
import {createHash,timingSafeEqual} from 'node:crypto';
import {adminConfigured,adminOrigin,staffAuth} from '@/lib/auth';
import {staffDb,staffLimit} from '@/lib/staff-db';
export const runtime='nodejs';
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
function same(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
const fail=(status:number,error:string)=>NextResponse.json({error},{status});
export async function POST(req:NextRequest){
 if(!adminConfigured())return fail(503,'Staff access is not configured.');
 if(req.headers.get('origin')!==adminOrigin())return fail(403,'Invalid origin.');
 try{
  const {name,email,password,code,kind}=await req.json();
  if(typeof name!=='string'||name.trim().length<2||name.trim().length>120||typeof email!=='string'||email.length>254||!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))||typeof password!=='string'||password.length<14||password.length>128||typeof code!=='string'||code.length<32||code.length>512||!['owner','invite'].includes(kind))return fail(400,'Check your details. Use at least 14 characters for the password.');
  const e=email.trim().toLowerCase(), n=name.trim();
  const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||'unknown';
  if(!await staffLimit('staff-activation-ip',ip,8,30)||!await staffLimit('staff-activation-email',e,5,30))return fail(429,'Too many activation attempts. Try later.');
  const db=staffDb(), hash=digest(code.trim());
  let role:string;
  if(kind==='owner'){
   const secret=process.env.ADMIN_BOOTSTRAP_TOKEN||'', ownerEmail=(process.env.ADMIN_OWNER_EMAIL||'').toLowerCase();
   if(secret.length<32||e!==ownerEmail||!same(hash,digest(secret))||(await db.query("SELECT 1 FROM staff_access WHERE role='owner'")).rowCount)return fail(403,'Activation not available.');
   role='owner';
  }else{
   const invite=(await db.query('SELECT role FROM staff_invitations WHERE email=$1 AND token_hash=$2 AND claimed_at IS NULL AND expires_at>now()',[e,hash])).rows[0];
   if(!invite)return fail(403,'Invitation is invalid or expired.');
   role=invite.role;
  }
  // This API is server-only. The public Auth router does not expose sign-up.
  const created=await staffAuth().api.signUpEmail({body:{name:n,email:e,password}});
  const uid=created.user.id;
  const client=await db.connect();
  try{
   await client.query('BEGIN');
   if(kind==='invite'){
    const claimed=await client.query('UPDATE staff_invitations SET claimed_at=now() WHERE email=$1 AND role=$2 AND token_hash=$3 AND claimed_at IS NULL AND expires_at>now() RETURNING email',[e,role,hash]);
    if(!claimed.rowCount)throw Error('Invitation no longer available');
   }
   await client.query('INSERT INTO staff_access(user_id,email,display_name,role) VALUES($1,$2,$3,$4)',[uid,e,n,role]);
   await client.query("INSERT INTO staff_audit(actor_id,action,target) VALUES($1,'account_activated',$2)",[uid,role]);
   await client.query('COMMIT');
  }catch(err){await client.query('ROLLBACK');throw err;}finally{client.release();}
  return NextResponse.json({ok:true},{headers:{'Cache-Control':'no-store'}});
 }catch{return fail(400,'Activation could not be completed. Check your details or contact the owner.');}
}
