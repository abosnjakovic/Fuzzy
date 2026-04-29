# Contributing to Fuzzy

Thanks for taking the time. A few ground rules so changes land smoothly.

## Workflow

1. Fork and create a topic branch from `main`.
2. `bun install` (Bun ≥ 1.3, Node ≥ 24).
3. Make your change. Match the surrounding code style; Biome will tell you when you don't.
4. Add or update tests. New behaviour without coverage will not be merged.
5. Run `bun run check && bun test` locally. CI runs the same steps plus `bun run build` and Playwright e2e.
6. Open a PR. Keep the title in Conventional Commits form (the title becomes the merge commit).

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org/) is enforced by `commitlint` both via a local Git hook (`commit-msg`) and in CI on PRs.

Examples that pass:

- `feat(switcher): add ⌘K shortcut to clear query`
- `fix(ranker): tie-break bookmarks by recency before alphabetic`
- `docs: link to the privacy policy from the README`
- `chore(deps): bump preact to 10.30`

Examples that fail:

- `Update stuff`
- `Fix bug`
- `WIP`

`feat`/`fix` triggers a release-please version bump on merge to `main`. `feat!` or a `BREAKING CHANGE:` footer triggers a major bump.

## Testing

- **Unit + component**: `bun test`. Add `*.test.ts(x)` files beside the source.
- **E2E**: `bun run test:e2e`. Requires a build first (`bun run build`).
- **Coverage**: `bunx --bun vitest run --coverage`. Thresholds (lines, functions, statements ≥ 80; branches ≥ 75) are enforced.

## Local hooks

`bun install` runs `lefthook install` automatically. The hooks run Biome and `tsc --noEmit` on staged files at commit time, then `commitlint` on the message. To skip them only when truly necessary, you can pass `--no-verify` — but please don't.

## What we won't merge

- Anything that adds analytics, telemetry, or remote logging — see [docs/privacy.md](docs/privacy.md).
- Speculative refactors with no behavioural change and no test backing.
- Changes that break MV3 compatibility (no `executeScript` of remote code, no `eval`).
