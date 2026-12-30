import 'server-only';
import {headers} from 'next/headers';
import {adminConfigured,staffAuth} from '@/lib/auth';
import {staffDb} from '@/lib/staff-db';
export {adminConfigured} from '@/lib/auth';
export type Role='owner'|'finance'|'programmes'|'reviewer';
export type Staff={id:string;email:string;name:string;role:Role;mfaReady:boolean;mfaEnrolled:boolean};
export async function currentStaff():Promise<Staff|null>{
 if(!adminConfigured())return null;
 const requestHeaders=await headers();
 if(!/(?:^|;\s*)(?:__Secure-)?ivi_staff\.session_token=/.test(requestHeaders.get('cookie')||''))return null;
 const auth=await staffAuth().api.getSession({headers:requestHeaders});
 if(!auth)return null;
 const res=await staffDb().query('SELECT user_id,email,display_name,role,active,mfa_activated_at FROM staff_access WHERE user_id=$1',[auth.user.id]);
 const row=res.rows[0];
 if(!row?.active||row.email!==auth.user.email)return null;
 const ready=Boolean(auth.user.twoFactorEnabled && row.mfa_activated_at && new Date(auth.session.createdAt).getTime()>=new Date(row.mfa_activated_at).getTime());
 return {id:row.user_id,email:row.email,name:row.display_name,role:row.role,mfaReady:ready,mfaEnrolled:Boolean(auth.user.twoFactorEnabled)};
}
export const roleLabels:Record<Role,string>={owner:'Owner',finance:'Finance officer',programmes:'Programme officer',reviewer:'Independent reviewer'};
export function canFinance(role:Role){return role==='owner'||role==='finance';}
export function canEnquiries(role:Role){return role==='owner'||role==='programmes';}
export function canReview(role:Role){return role==='owner'||role==='reviewer';}
export const projects:Record<string,string>={general:'General mission','project-freeman':'Project Freeman','redemption-wings':'Redemption Wings','harmony-shelters':'Harmony Shelters'};
export const money=(minor:unknown)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:2}).format(Number(minor||0)/100);
