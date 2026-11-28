# AGENTS.md

## Project

`@eliware/test` validates Eliware repositories with deterministic checks.
Eliware owns this repository.

## Scope and boundaries

Run checks for profiles in `package.json.eliware.apply`.
Keep semantic reviews outside this package.

## Layout

Keep source modules in `src/`.
Keep launchers in `bin/`.
Keep tests in `tests/`.
Keep fixtures in `test-fixtures/`.
Keep guides in `docs/`.
Keep specifications in `specs/`.

## Development

Use Node.js 26 or newer and native ESM.
Give each source and test module one cohesive purpose.
Mirror each `src/` `.mjs` file with one same-path `tests/` `.test.mjs` file.

## Validation

Run `npm test` for aggregate validation.
Run `npm run lint` for lint checks.
Run `npm run audit` for dependency checks.
Run `npm run format` to format files.
Run `npm run format:check` to check formatting.

## Security

Keep credentials, secrets, private data, and runtime state out of Git.

## Changes

Describe every user-visible change in `RELEASE_NOTES.md`.

## Application

Run focused tests first during development.
Run one test file with `npm test -- tests/path/to/example.test.mjs`.
Run multiple test files with `npm test -- tests/path/to/first.test.mjs tests/path/to/second.test.mjs`.
Prevent repeated full-suite runs during development.
Run the full `npm test` suite for final validation before a commit, milestone, or release.

## CLI

Run `eliware-test` with no arguments to run aggregate repository validation.
Run `eliware-test --help` to show command syntax without running validation.
Run `eliware-test --version` to show the package version without running validation.

Run `eliware-test [--debug-timing] <test-path> ... [-- Jest options]` to run focused tests.
Pass repository-relative test paths under `tests/` before `--`.
Pass supported Jest options after `--`.

Run `eliware-test --lint [--threads=<positive-count>]` to lint repository files.
If you omit `--threads`, Oxlint selects its default worker count.
Run `eliware-test --format [Prettier options]` to format repository files.
Run `eliware-test --format-check [Prettier options]` to check formatting without writing files.
If you omit Prettier options, Prettier uses repository configuration and scope.

Run `eliware-test --audit [--no-fund] [--no-progress]` to check production dependencies.
If you omit audit flags, npm enables both notices by default.
Run `eliware-test --pack [npm pack options]` to check package contents in dry-run mode.
If you omit pack options, npm pack uses scripts-disabled execution and JSON output.
Use `--debug-timing` once before a test path or tool mode, or by itself.

Document CLI commands and exit codes in `README.md` and [the usage guide](docs/usage.md).
Read exit code meanings in [the troubleshooting guide](docs/troubleshooting.md#read-exit-codes).

## npm publication

Use `.github/workflows/npm.yaml` for package publication.
Follow the approved release process before publication.
