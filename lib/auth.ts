import 'server-only';
import {betterAuth} from 'better-auth';
import {twoFactor} from 'better-auth/plugins/two-factor';
import {staffDb} from '@/lib/staff-db';

export function adminConfigured(){
 return Boolean(process.env.DATABASE_URL && (process.env.RATE_LIMIT_SALT?.length||0)>=32 &&
  (process.env.ADMIN_SESSION_SECRET?.length||0)>=32 && process.env.ADMIN_ENABLED==='true');
}
export function adminOrigin(){
 const explicit=process.env.ADMIN_BASE_URL;
 if(explicit)return new URL(explicit).origin;
 if(process.env.VERCEL_ENV==='preview' && process.env.VERCEL_URL)return 'https://'+process.env.VERCEL_URL;
 return new URL(process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000').origin;
}
function authInstance(){
 return betterAuth({
  appName:'Inspired Verses International',
  baseURL:adminOrigin(),
  secret:process.env.ADMIN_SESSION_SECRET!,
  database:staffDb(),
  emailAndPassword:{enabled:true,autoSignIn:false,minPasswordLength:14,maxPasswordLength:128},
  session:{expiresIn:60*60*4,updateAge:60*60*4,cookieCache:{enabled:false}},
  rateLimit:{enabled:true,storage:'database',window:60,max:60,customRules:{'/sign-in/email':{window:60,max:5},'/two-factor/verify-totp':{window:60,max:5},'/two-factor/verify-backup-code':{window:60,max:5}}},
  advanced:{cookiePrefix:'ivi_staff',useSecureCookies:adminOrigin().startsWith('https:'),ipAddress:{ipAddressHeaders:['x-vercel-forwarded-for']}},
  plugins:[twoFactor({issuer:'Inspired Verses International',trustDeviceMaxAge:0})]
 });
}
let cached:ReturnType<typeof authInstance>|undefined;
export function staffAuth(){
 if(!adminConfigured())throw new Error('Staff authentication is not configured');
 return cached??=authInstance();
}
