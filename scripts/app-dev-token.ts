/**
 * Development only: signs a 30-day access token for a fixed dev user and writes it into
 * astroapp/src/utils/devToken.ts, so the app can call the modules that already run on this
 * backend (Kundali, places) while its auth is still mocked. Rerun when it expires:
 *
 *   npm run token:app
 */
import 'dotenv/config';
import { writeFileSync } from 'fs';
import { join, resolve } from 'path';
import { JwtService } from '@nestjs/jwt';

if (process.env.NODE_ENV === 'production') {
  console.error('app-dev-token is disabled in production');
  process.exit(1);
}

/** Fixed, so profiles saved in development stay visible after the token is regenerated. */
const DEV_USER_ID = '00000000-0000-4000-8000-00000000de70';

const out = resolve(process.argv[2] ?? join(__dirname, '../../astroapp/src/utils/devToken.ts'));
const token = new JwtService({ secret: process.env.JWT_ACCESS_SECRET }).sign(
  { sub: DEV_USER_ID, role: 'user' },
  { expiresIn: '30d', issuer: process.env.JWT_ISSUER ?? 'astro-backend' },
);
const expires = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);

writeFileSync(
  out,
  `/**
 * Development-only token for the local astro-backend, written by \`npm run token:app\` in
 * astro-backend (expires ${expires}). Used only in __DEV__ for the API paths in
 * config.liveApiPaths while the rest of the app runs on mocks. Never used in release builds.
 */
export const DEV_API_TOKEN: string | null = __DEV__ ? '${token}' : null;
`,
);
console.log(`wrote ${out} (expires ${expires})`);
