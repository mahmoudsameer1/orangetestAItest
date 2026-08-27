import { existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Refuses to start the suite while a test-generator job is verifying.
 *
 * Two runs cannot share this project: the generator rewrites the spec it is
 * working on between repair attempts, and every run signs in as the same
 * account, where a second authentication can invalidate the first. Started by
 * hand at the wrong moment the symptoms point everywhere except the real cause,
 * so this fails plainly instead.
 *
 * The generator's own verification run sets TESTGEN_VERIFY=1 and is let through.
 */
const LOCK_FILE = join(dirname(fileURLToPath(import.meta.url)), '.testgen-verifying.json');
const STALE_AFTER_MS = 30 * 60_000;

export default function guard() {
  if (process.env.TESTGEN_VERIFY === '1') return;
  if (!existsSync(LOCK_FILE)) return;

  let lock;
  try {
    lock = JSON.parse(readFileSync(LOCK_FILE, 'utf8'));
  } catch {
    rmSync(LOCK_FILE, { force: true });
    return;
  }

  const age = Date.now() - Date.parse(lock.startedAt ?? 0);
  const alive = (() => {
    try {
      process.kill(lock.pid, 0);
      return true;
    } catch {
      return false;
    }
  })();

  if (!Number.isFinite(age) || age > STALE_AFTER_MS || !alive) {
    rmSync(LOCK_FILE, { force: true });
    return;
  }

  throw new Error(
    [
      '',
      'The test generator is verifying a spec right now, so the suite cannot run.',
      '',
      `  job:     ${lock.jobId}`,
      `  started: ${lock.startedAt}`,
      '',
      'Wait for the job to finish, or stop it and delete .testgen-verifying.json.',
      '',
    ].join('\n'),
  );
}
