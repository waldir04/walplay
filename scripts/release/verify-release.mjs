#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

import {
  formatError,
  parseTag,
  readPackageVersion,
  tagMatchesApp,
  tagPrefix,
  validateReleaseRecord,
  versionsMatch,
} from './lib/release-manifest.mjs';

/**
 * Fail-closed release verification shared by both deployment workflows.
 *
 * Usage:
 *   node scripts/release/verify-release.mjs --app <frontend|backend> --event-tag <tag>
 *
 * Runs after checkout and setup-node, before any install, build, or hosting call.
 */

function fail(assertion, message) {
  console.error(formatError(assertion, message));
  process.exit(1);
}

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function parseArguments(argv) {
  const options = { app: null, eventTag: null };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--app') {
      options.app = argv[index + 1] ?? null;
      index += 1;
    } else if (argument === '--event-tag') {
      options.eventTag = argv[index + 1] ?? null;
      index += 1;
    } else {
      fail('arguments', `unknown argument "${argument}"; expected --app and --event-tag`);
    }
  }

  return options;
}

async function fetchRelease(repository, tag, token) {
  const url = `https://api.github.com/repos/${repository}/releases/tags/${encodeURIComponent(tag)}`;

  let response;
  try {
    response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'walplay-release-verification',
      },
    });
  } catch (error) {
    fail('github-release-api', `release lookup failed for ${tag}: ${error.message}`);
  }

  if (!response.ok) {
    fail(
      'github-release-api',
      `release lookup for ${tag} returned HTTP ${response.status}`,
    );
  }

  try {
    return await response.json();
  } catch (error) {
    fail('github-release-api', `release lookup for ${tag} returned invalid JSON: ${error.message}`);
  }
}

async function main() {
  const { app, eventTag } = parseArguments(process.argv.slice(2));

  // 1. Application argument.
  if (app !== 'frontend' && app !== 'backend') {
    fail('app', `--app must be "frontend" or "backend", got ${JSON.stringify(app)}`);
  }

  // 2. Tag grammar.
  const parsed = parseTag(eventTag);
  if (!parsed) {
    fail(
      'tag-grammar',
      `event tag ${JSON.stringify(eventTag)} does not match <frontend|backend>-vMAJOR.MINOR.PATCH`,
    );
  }
  const tag = eventTag;

  // 3. Tag prefix matches the workflow application.
  if (!tagMatchesApp(tag, app)) {
    fail('tag-prefix', `tag ${tag} does not start with ${tagPrefix(app)}`);
  }

  // 4. The event tag equals the tag being verified.
  if (eventTag !== tag) {
    fail('event-tag', `event tag ${eventTag} does not equal verified tag ${tag}`);
  }

  // 5. Event name, when provided by the runner.
  const eventName = process.env.GITHUB_EVENT_NAME;
  if (eventName && eventName !== 'release') {
    fail('event-name', `expected GITHUB_EVENT_NAME=release, got ${eventName}`);
  }

  // 6. Token and repository are present. Values are never printed.
  const token = process.env.GH_TOKEN;
  const repository = process.env.GITHUB_REPOSITORY;
  if (!token) {
    fail('github-token', 'GH_TOKEN is required for release verification');
  }
  if (!repository) {
    fail('github-repository', 'GITHUB_REPOSITORY is required for release verification');
  }

  // 7. The release exists for the tag.
  const release = await fetchRelease(repository, tag, token);

  // 8. The release is published, non-draft, non-prerelease, and matches the tag.
  const releaseProblems = validateReleaseRecord(release, tag);
  if (releaseProblems.length > 0) {
    fail('release-state', releaseProblems.join('; '));
  }

  // 9. Resolve the tag commit.
  let tagCommit;
  try {
    tagCommit = git(['rev-parse', '--verify', `refs/tags/${tag}^{commit}`]);
  } catch {
    fail('tag-commit', `cannot resolve refs/tags/${tag}^{commit}`);
  }

  // 10. The checkout is that commit.
  const headCommit = git(['rev-parse', 'HEAD']);
  if (headCommit !== tagCommit) {
    fail('checkout-commit', `HEAD ${headCommit} does not equal tag commit ${tagCommit}`);
  }

  // 11. The checkout is exactly the tag, not a branch containing it.
  let described;
  try {
    described = git(['describe', '--tags', '--exact-match', 'HEAD']);
  } catch {
    fail('exact-tag', `HEAD ${headCommit} is not exactly tag ${tag}`);
  }
  if (described !== tag) {
    fail('exact-tag', `git describe returned ${described}, expected ${tag}`);
  }

  // 12. The tag commit is an ancestor of origin/main.
  try {
    git(['rev-parse', '--verify', 'refs/remotes/origin/main^{commit}']);
  } catch {
    fail(
      'main-ancestry',
      'origin/main is not available in the checkout; fetch main before verifying',
    );
  }
  try {
    execFileSync('git', ['merge-base', '--is-ancestor', tagCommit, 'origin/main'], {
      stdio: ['ignore', 'ignore', 'pipe'],
    });
  } catch {
    fail('main-ancestry', `tag commit ${tagCommit} is not an ancestor of origin/main`);
  }

  // 13. The tag version equals the application package version.
  let packageVersion;
  try {
    packageVersion = readPackageVersion(app);
  } catch (error) {
    fail('package-version', error.message);
  }
  if (!versionsMatch(parsed.version, packageVersion)) {
    fail(
      'package-version',
      `${app}/package.json version ${packageVersion} does not equal tag version ${parsed.version}`,
    );
  }

  console.log(`verified release ${tag}: version=${parsed.version} commit=${tagCommit}`);

  const outputFile = process.env.GITHUB_OUTPUT;
  if (outputFile) {
    appendFileSync(outputFile, `version=${parsed.version}\ncommit=${tagCommit}\n`);
  }
}

await main();
