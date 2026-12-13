/**
 * Starts the website on its server (the Docker image's command) and does the two things
 * `next start` doesn't:
 *  - once it's up, marks the prebuilt pages stale (see src/app/next/refresh/route.ts)
 *  - every minute, publishes posts whose scheduled time has come
 */
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const port = process.env.PORT || '3000';
const token = randomBytes(32).toString('hex');

const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', port], {
  stdio: 'inherit',
  env: { ...process.env, INTERNAL_TOKEN: token },
});
let stopping = false;
server.on('exit', (code) => process.exit(stopping ? 0 : (code ?? 1)));
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    stopping = true;
    server.kill(signal);
  });
}

async function call(method, path) {
  const response = await fetch(`http://127.0.0.1:${port}${path}`, {
    method,
    headers: { 'x-internal-token': token },
    signal: AbortSignal.timeout(60_000),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`${response.status} ${body.slice(0, 200)}`);
}

/** Keeps trying: the database may start later than the website. */
async function refreshPages() {
  for (;;) {
    try {
      await call('GET', '/next/health/');
      await call('POST', '/next/refresh/');
      return;
    } catch {
      await sleep(1_000);
    }
  }
}

await refreshPages();
console.log('Pages refreshed from the CMS.');

for (;;) {
  await sleep(60_000);
  try {
    await call('GET', '/api/payload-jobs/run/');
  } catch (error) {
    console.error('Could not run scheduled publishing:', error.message);
  }
}
