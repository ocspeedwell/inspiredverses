import 'server-only';
import {Pool} from 'pg';
import {createHash} from 'node:crypto';

let pool:Pool|undefined;
export function staffDb(){
 if(!process.env.DATABASE_URL)throw new Error('Database not configured');
 return pool??=new Pool({connectionString:process.env.DATABASE_URL,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:10000});
}
export async function staffLimit(scope:string,subject:string,maximum:number,minutes:number){
 const salt=process.env.RATE_LIMIT_SALT;
 if(!salt||salt.length<32)throw new Error('Rate limiting not configured');
 const hash=createHash('sha256').update(salt+':'+subject.toLowerCase()).digest('hex');
 const window=new Date(Math.floor(Date.now()/(minutes*60000))*minutes*60000);
 const result=await staffDb().query('INSERT INTO request_limits(scope,subject_hash,window_start) VALUES($1,$2,$3) ON CONFLICT(scope,subject_hash,window_start) DO UPDATE SET hits=request_limits.hits+1 RETURNING hits',[scope,hash,window]);
 return Number(result.rows[0].hits)<=maximum;
}
