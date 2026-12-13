import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = resolve(
  fileURLToPath(new URL('../../..', import.meta.url)),
);

/**
 * Lint one commit message or Pull Request title with the repository's commitlint
 * configuration. This is the single grammar shared by the local `commit-msg` hook,
 * the `Validate PR title` check, and the tests.
 *
 * @param {string} message
 * @param {{ stdio?: 'inherit' | 'pipe' | 'ignore' }} [options]
 * @returns {number} commitlint exit status (0 = valid)
 */
export function lintConventionalMessage(message, options = {}) {
  const { stdio = 'inherit' } = options;
  const workingDirectory = mkdtempSync(join(tmpdir(), 'walplay-commitlint-'));

  try {
    const messageFile = join(workingDirectory, 'COMMIT_EDITMSG');
    writeFileSync(messageFile, message.endsWith('\n') ? message : `${message}\n`);

    const result = spawnSync(
      'npx',
      ['--no', '--', 'commitlint', '--edit', messageFile],
      {
        cwd: repositoryRoot,
        stdio,
        env: process.env,
      },
    );

    if (result.error) {
      throw result.error;
    }

    return typeof result.status === 'number' ? result.status : 1;
  } finally {
    rmSync(workingDirectory, { recursive: true, force: true });
  }
}
