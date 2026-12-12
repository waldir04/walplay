# Walplay Project Instructions

## Git Branching Rules
All branches MUST follow the rules in `.specify/memory/constitution.md` under **Git branch naming for specifications** and **Git branch naming for non-specification branches**. 

- For specification workflows, export `GIT_BRANCH_NAME="<prefix>/NNN-<slug>"` before invoking `/speckit.specify` or `/speckit.git.feature` so the Spec Kit Git extension applies the dynamic prefix instead of its static template.
- For non-specification tasks, create the branch directly with `git checkout -b <prefix>/<slug>` without Spec Kit numbering.

## Git Commit Rules

- Before invoking /speckit.git.commit, review git status and git diff to identify all pending changes.
- Follow all applicable commit conventions and Git hook requirements defined in `.specify/memory/constitution.md` under **Automated Quality Gates, Git Hooks, and Commit Convention (NON-NEGOTIABLE)**. Do not duplicate or redefine these rules here.
- Stage only files related to the current task. Never include unrelated changes or existing user modifications.
- If unrelated or ambiguous changes are present, ask the user for clarification before staging or committing.
- Manual invocation of /speckit.git.commit MUST work independently of automatic hooks and auto_commit configuration.
- Creating commits MUST require explicit user authorization. Never create commits automatically.
- Never push changes unless explicitly requested by the user.
- After any commit is successfully created, including commits created by Spec Kit hooks or automated workflows, you MUST continue with the Pull Request Rules before ending your response.
- Do not consider reporting the commit hash and summary as completion of the requested workflow.
- If the commit was created successfully, generate and display the complete GitHub-ready Pull Request description in the same response.
- If the target branch cannot be determined, ask the user before generating the description.

## Pull Request Rules

- Follow the repository's `.github/pull_request_template.md` when generating Pull Request descriptions.
- After completing the implementation and creating the requested commit(s), generate a GitHub-ready Pull Request description.
- Analyze the complete set of changes introduced by the current feature branch compared to its target branch. Do not rely exclusively on the latest commit.
- Include the related GitHub Issue when available, using the appropriate GitHub closing keyword (e.g., `Closes #123`).
- Summarize the purpose, main changes, and relevant technical decisions.
- Report only tests, builds, and quality checks that were actually executed.
- Include screenshots or recordings when relevant to UI changes and available.
- For UI changes, identify which screens or interactions require screenshots.
- Do not fabricate screenshots or use mockups as evidence of implemented functionality.
- If screenshots are not available, leave the section as a placeholder and inform the user what should be captured.
- For backend-only changes, omit the Screenshots section.
- Do not invent functionality, test results, metrics, or implementation details.
- Keep the description concise and focused on the current task.
- Output the complete description in Markdown, ready to copy into GitHub.
- After any commit is successfully created, including commits created by Spec Kit hooks or automated workflows, you MUST continue with these rules before ending your response.
- Do not consider reporting the commit hash and summary as completion of the requested workflow.
- If the target branch cannot be determined, ask the user before generating the description.
- Do not create, publish, or submit a Pull Request unless explicitly requested by the user.
- Never push changes unless explicitly requested by the user, as defined in Git Commit Rules.

## Product Context

Before creating or modifying any feature specification, implementation plan, task list, or application code, you MUST review the following project documents:

1. `.specify/memory/constitution.md` — authoritative source for engineering principles, architectural standards, and development rules.
2. `docs/product-overview.md` — authoritative source for product vision, MVP scope, general business rules, user expectations, and feature relationships.

## Modern Web Development Guidelines

When working on frontend features, you MUST use the installed Modern Web Guidance skill when relevant.

- Consult relevant guidance before implementing or modifying browser APIs, HTML, CSS, responsive layouts, accessibility, UI interactions, or frontend performance optimizations.
- Prefer native browser capabilities and semantic HTML over unnecessary JavaScript or additional dependencies.
- Check Baseline browser compatibility before adopting modern web platform features.
- Respect the project's browser support requirements and existing architectural decisions.
- Apply progressive enhancement when necessary to ensure a reliable user experience.
- Avoid experimental or limited-availability APIs unless explicitly justified.
- Do not introduce unnecessary dependencies or replace existing libraries solely because a newer native alternative exists.
- Apply only the guidance relevant to the current task. Do not load or follow unrelated recommendations.
- If the skill is unavailable, continue following the project's existing engineering standards and do not assume that external guidance has been consulted.

## Specification Rules

- All feature specifications MUST align with the product scope and principles defined in these documents.
- Do not introduce functionality outside the MVP without explicitly identifying it as out of scope or requesting clarification.
- Do not contradict existing product decisions.
- If a feature requirement is ambiguous or conflicts with the Product Overview, identify the conflict and request clarification rather than making unsupported assumptions.
- Feature-specific requirements may refine general product requirements but MUST NOT silently contradict them.
- When a significant product decision changes, identify whether the Product Overview also needs to be updated.

These documents must be reviewed as part of the Spec Kit workflow, not treated as optional reference material.

## Release and Deployment Rules

- Do not create, move, delete, or force-push release tags; do not create or edit GitHub Releases,
  and do not deploy, trigger hosting, or change hosting settings. Release and deployment happen only
  through the documented human-merged Release Please flow.
- A human merge of a Release Pull Request is the only authorization for a tag, Release, or
  deployment. Never enable auto-merge, approve, or merge a Release Pull Request on your own.
- Keep release verification fail-closed: `scripts/release/verify-release.mjs` runs before any
  install, build, or hosting call, and workflows stay read-only.
- Never bypass or weaken `Validate PR title`, `Release bootstrap check`, `Branch name validation`,
  or `Validate PR Source Branch`.
- Release Please configuration, the manifest, and the bootstrap pin are committed release state.
  Change them only with reviewed changes; remove `release-as` after the first release of each
  application.
- Owner-only settings (GitHub App, required checks, tag rulesets, Cloudflare, Render) are documented
  in `docs/release-management.md` and are never automated from this repository.
