# AGENTS.md

## Project

`@eliware/test` validates Eliware repositories with deterministic checks.
Keep repository-specific policy in the selected specifications.

## Scope and boundaries

Run checks for profiles in `package.json.eliware.apply`.
Keep semantic reviews outside the CLI.

## Layout

Keep implementation modules in `src/` and launchers in `bin/`.
Keep tests in `tests/` and fixtures in `test-fixtures/`.
Keep end-user guides in `docs/` and requirements in `specs/`.

## Development

Use Node.js 26 or newer and native ESM.
Read the selected profile specifications before changing validation behavior.

## Validation

Run `npm test` for aggregate validation.
Run `npm run lint` for lint checks.
Run `npm run audit` for dependency checks.
Run `npm run format` to format files.
Run `npm run format:check` to check formatting.
Read [the validation guide](docs/validation.md) for aggregate and focused runs.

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

Use `eliware-test --help` to list supported commands.
Use `eliware-test --version` to print the package version.
Read [the usage guide](docs/usage.md) for command options.
Read [the troubleshooting guide](docs/troubleshooting.md#read-exit-codes) for exit codes.

## npm publication

Use `.github/workflows/npm.yaml` for package publication.
Follow the approved release process before publication.
