import 'server-only';
import {neon} from '@neondatabase/serverless';
import {createHash} from 'node:crypto';

export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('Database not configured');
  return neon(url);
}

export async function limit(scope: string, subject: string, maximum: number, minutes = 60) {
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt || salt.length < 32) throw new Error('Rate limiting not configured');
  const hash = createHash('sha256').update(salt + ':' + subject.toLowerCase()).digest('hex');
  const sql = db();
  const window = new Date(Math.floor(Date.now() / (minutes * 60000)) * minutes * 60000).toISOString();
  const result = await sql`INSERT INTO request_limits (scope,subject_hash,window_start)
      VALUES (${scope},${hash},${window})
      ON CONFLICT (scope,subject_hash,window_start) DO UPDATE SET hits=request_limits.hits+1
      RETURNING hits`;
  return Number(result[0].hits) <= maximum;
}
