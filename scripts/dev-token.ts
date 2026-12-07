/**
 * Development only: signs an access token so the APIs can be called before
 * the auth module (phone OTP / Google / Apple) exists.
 *
 *   npm run token:dev               -> user token
 *   npm run token:dev -- admin      -> admin token
 */
import 'dotenv/config';
import { randomUUID } from 'crypto';
import { JwtService } from '@nestjs/jwt';

if (process.env.NODE_ENV === 'production') {
  console.error('dev-token is disabled in production');
  process.exit(1);
}

const role = process.argv[2] ?? 'user';
const sub = process.argv[3] ?? randomUUID();
const jwt = new JwtService({ secret: process.env.JWT_ACCESS_SECRET });

const token = jwt.sign(
  { sub, role },
  { expiresIn: '7d', issuer: process.env.JWT_ISSUER ?? 'astro-backend' },
);
console.log(token);
