#!/usr/bin/env node
import { lintConventionalMessage } from './lib/conventional-message.mjs';

/**
 * Validate the Pull Request title with the same commitlint configuration as the local
 * `commit-msg` hook. The check applies only to Pull Requests targeting `develop`;
 * other bases pass with a notice. It never edits, approves, or merges the Pull Request.
 */

const baseRef = process.env.BASE_REF ?? '';
const title = process.env.PR_TITLE ?? '';

if (baseRef !== 'develop') {
  console.log(
    `::notice::Validate PR title does not apply to base branch "${baseRef || 'unknown'}"; skipping.`,
  );
  process.exit(0);
}

if (title.trim().length === 0) {
  console.error('::error::Validate PR title received an empty Pull Request title.');
  process.exit(1);
}

const status = lintConventionalMessage(title);
process.exit(status === 0 ? 0 : 1);
