# Validation

@eliware/test runs deterministic checks for the selected profiles.
It does not change external systems.
It does not run semantic reviews.

## Aggregate validation

Run this command from the consumer repository root:

```text
eliware-test
```

The CLI selects checks from `package.json.eliware.apply`.
The audit stage has a 30-second runtime limit.
If it reaches the limit, @eliware/test stops the process and reports a warning.
Validation continues, and the timeout does not change the aggregate exit code.
If npm audit fails, the CLI reports severity counts and advisory details from npm's JSON report.
Use an approved `stage:audit` exemption to allow listed advisory IDs until its expiry date.

An expired exemption stops validation before the audit and Jest stages.
An approved audit exemption suppresses matching advisories without printing a warning.

The audit omits development dependencies and rejects any unlisted issue at or above high severity.

The CLI runs these stages at the same time:

1. Lint.
2. Format check.
3. npm audit.
4. npm outdated.

The outdated stage reports packages when newer releases exist.
The aggregate output lists these packages in one warning.
These findings do not fail validation.
If the command cannot run or its output is invalid, validation fails with exit code 8.

The CLI waits until all four stages complete.
If any stage fails, the CLI skips the remaining checks and Jest.

If all four stages pass, the CLI runs the enabled package stages and convention checks at the
same time:

1. Package check when `npm-published` applies.
2. Typecheck when `library` applies.
3. Build when `web` applies.
4. All selected convention checks.

The CLI waits until all stages and checks complete.
If any stage or check fails, the CLI skips Jest.
If all stages and checks pass, the CLI runs Jest and coverage.
The CLI reports all failures and returns the highest failure code.
The CLI runs Jest without the consumer's `npm test` script.

Repository discovery skips Git-ignored paths at every depth.
It skips directories named `artifacts/` at every depth.

## Focused validation

Pass one or more test paths to select a focused run:

```text
eliware-test tests/example.test.mjs
eliware-test tests/one.test.mjs tests/two.test.mjs
```

The CLI runs only the selected Jest tests.
It checks lint, format, and applicable layout rules for each selected test and matching source module.
It checks coverage for each matching source module.

The matching source must be a regular file inside the repository.
The CLI rejects symbolic links in the source path.
It runs other checks only when their rules can use the selected files.
It skips repository-wide checks that cannot use the focused file list.

Pass a Jest option after `--`:

```text
eliware-test tests/example.test.mjs -- --testNamePattern "case name"
```

Put each test path before `--`.
Do not pass tool modes with focused paths.
The CLI rejects absolute paths, parent traversal, and paths that do not start with `tests/`.
The CLI also rejects options that replace its Jest configuration, reporters, coverage, or test selection.

The General profile requires one `.test.mjs` file for each maintained `.mjs` source when code exists.
Each test file must contain an executable Jest test.
Store each library declaration file in the directory of its matching `.mjs` source.

## Jest and coverage

The CLI uses consumer Jest when available.
If not, it uses bundled Jest.
It reads supported Jest settings from `package.json`.
It rejects Jest configuration files not in `package.json`.
Configured reporter names must be strings.
Reporter option objects are not supported.

Jest uses its default worker pool on each run.
The CLI enables the Jest cache in the resolved coverage directory's `cache` subdirectory.
Pass `--detectOpenHandles` to find open handles. Jest then runs in-band with a 4096 MB heap limit.

It adds a reporter and coverage reports.
It keeps the consumer's required coverage settings.
The selected profile rules define required coverage thresholds.

By default, the CLI uses the consumer's `coverage/` directory.
Set `ELIWARE_TEST_COVERAGE_ROOT` to an absolute directory to share coverage across workspaces.
The CLI uses `GITHUB_REPOSITORY` to select an owner and repository directory under that root.
The CLI rejects traversal and symbolic links in the directory path.

Before Jest runs, the CLI removes earlier reports and keeps the cache, lock and timing log.
Jest writes coverage reports to that directory.
The CLI saves redacted Jest output as plain text in `jest.log` under the resolved directory.
The file does not contain harness progress records.
On failure, the CLI shows the failed suite and its assertion or error details.

The CLI sets `ELIWARE_TEST_JEST_CONSOLE_REPORT` for its Jest process to the
`jest-console-events.json` file in the resolved coverage directory. Do not set this internal
variable directly.

The package lock check accepts a transitive version outside its parent range when a root override selects that version.
It checks that the locked version satisfies the override.
Scoped overrides follow dependency paths when npm hoists packages.
When a package has multiple paths, the check evaluates each applicable scope.
It keeps the parent range check when no root override applies.

The CLI leaves `eliware-test.log` in the resolved directory after each validation run.
When Jest runs, the CLI also leaves `jest.log` and coverage reports there.
The CLI writes stage, check, and suite timing to `eliware-test.log`.

When validation starts, the CLI prints `Logging to ./coverage/eliware-test.log...`.
When Jest is about to run, the CLI prints `Logging to ./coverage/jest.log...`.
The CLI keeps the timing log while it clears other coverage files.
The CLI does not use system temp or user folders for coverage files unless the configured root selects one.

## Shared validation locks

The CLI acquires `eliware-test.lock` in the resolved directory before it reads logs or removes reports.
The lock records a unique ID, host, process ID and heartbeat.
The owner refreshes the heartbeat every 5 seconds.

Each waiting run has its own deadline. The lock does not guarantee acquisition order.
All runs check the lock every 5 seconds and wait a maximum of three minutes.
After three unchanged checks and 15 seconds without a heartbeat, the CLI checks the local owner process.

The CLI can remove a stale lock only when it can verify termination in the same Linux process namespace.
The guard protects the final check and removal from concurrent lock changes.
A remote host, an unknown owner or an unconfirmed child stop requires manual recovery.

The CLI uses a directory guard to serialize lock changes.
If storage fails or a guard remains after a crash, stop all runs before removing the lock and guard.
Verify that no child process uses the directory before recovery.
Do not remove a lock based on its age alone.

Each test suite has a ten-second limit.
A 15-second watchdog also covers startup and pauses between suites.
Output does not change the limits.
The CLI requests a graceful stop after a timeout.
It forces a stop after one second.
It waits one more second for the child to close.

If the child does not close, the CLI reports an error and retains the lock.
If a close event arrives later, the CLI records the termination as confirmed.

## Read the summary

After a clean aggregate or focused run, the CLI reports:

- The number of checks, Jest suites, and tests.
- The number of lint warnings, format issues, audit issues, and pack issues.
- The time for checks, Jest, and the full run.
- The exit code on the final line.

Use `--debug-timing` to show stage, check, and suite timings on the console.
The CLI writes timing lines to `coverage/eliware-test.log` when validation starts.
The `--help` and `--version` commands exit before validation starts.

## README links

The general profile checks local README links and Markdown fragments.
It checks supported links in Markdown and quoted HTML attributes.
It does not fetch external links or fragments.
It ignores links in code spans and fenced code blocks.
Read the general convention files for the supported link forms.

For `@eliware/test` 26.x, keep `[MIT © Eliware](LICENSE)` because that version requires the legacy label.
Before upgrading to 27.0.0, change the label to `[MIT © eliware](LICENSE)`.
The 27.0.0 validation accepts the lowercase label and rejects the legacy label.

## Project names in Markdown

The general profile checks `eliware` and known project names in Markdown prose.
Write `eliware` in lowercase.
When you name a project, use `@eliware/<repository>` with its lowercase repository name.
The check preserves code, URLs, link destinations, technical paths, and email addresses.
It reports each issue with its file and line number.
When database lookup is unavailable, it checks the current package name and `eliware`.

## Repository specifications

The CLI parses all YAML files in `specs/`.
The CLI checks YAML syntax in all files.
It checks the directives schema only when a YAML document has a top-level `directives` key.
It checks unique rule IDs across all directive files.
It checks each `specs/` index against YAML files in its folder and child indexes.

The YAML line-count rule checks every repository YAML file and reports under `E-0.1.0.1.4.0`.
An exemption for that rule does not skip YAML parsing or other checks.
Read the profile rules for the full `specs/` layout.
Release-note validation requires a full Git history and all repository tags.
It checks that each prior release entry has a matching `v<version>` tag.
Set `fetch-depth: 0` on `actions/checkout` in GitHub Actions.

## Knit configuration

The General profile checks `.knit/deploy.yaml`.
Test accepts empty deployment lists and validates commands and timeouts for each configured target.
@eliware/test rejects the exact target `dev` in push and tag deployment lists.
It accepts `dev` as part of a longer target name or deployment path.
Test does not run deployments or send Discord notifications.
Read [Usage](usage.md#configure-knit) for the supported fields.

## Database profile

The database profile checks static MySQL environment names in `src/`, `bin/`, and `scripts/`.
It also checks `.env.example` when that file exists.

Use `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, and `MYSQL_DATABASE`.
Use `MYSQL_SSL` or `MYSQL_TLS_CA_FILE` for optional TLS settings.
Use `MYSQL_READHOST` and `MYSQL_READPORT` for an optional read replica.

If code references a MySQL variable, declare it once in `.env.example`.
Use empty credential values in the example file.
The check rejects connection URLs, other names, and repository-specific prefixes.
Cloudflare D1 bindings do not require MySQL settings.

## Package metadata and links

The general check uses `mysql2` to query the `repo_map` database.
It finds a record by the full repository name derived from `package.json.name`.
It checks the repository ID, description, keyword set, profile set, and exemptions against package metadata.

The SQL ID is an integer. The check adds the `E-` prefix before comparing it with `package.json.eliware.id`.
The check compares profile order separately through the canonical profile rules.

The check reads the current user's `~/.test/.env` file.
The optional `MYSQL_SSL` value contains a JSON object with TLS options.
Missing settings, connection failures, and query failures skip SQL checks.
The check reports an error when the repository record is missing.

Invalid results and mismatched metadata fail validation.
The check uses the same rules in GitHub Actions and local environments.

Consumer repositories require no database settings.

The CLI checks local README links and fragments without network access.
It does not check if an external website responds.

## Data and validation scope

The CLI checks tracked links through the Git index.
It rejects tracked file and directory symlinks.
It does not resolve symlink targets.

Keep secrets out of child command output.
The CLI redacts known secrets when it writes diagnostics.
The CLI also redacts recognized credential assignments, SQL URLs, and PEM blocks across output chunks.
PEM is a text format for keys and certificates.
The CLI can omit oversized URLs or incomplete keys.
That redaction cannot find all secrets.

## README and AGENTS sections

The general checks require content after every required level-two heading in `README.md` and
`AGENTS.md`.
The checks report a section when it contains only blank lines or other headings.
The semantic conventions define the information that belongs in each section.

## Documentation and release notes

The General profile requires documentation and release notes in every repository.
Keep a `docs/README.md` index and link it from the root `README.md`.
Index each maintained Markdown file in `docs/`, except the index itself.
Keep `RELEASE_NOTES.md` and link it from the root README `Usage` section.
Read the General convention files for release-note format and content rules.

The General profile rejects empty directories outside ignored paths.
Add `.gitkeep` when a directory needs a tracked placeholder.

@eliware/test runs validation only. It does not change external systems.

## Code in workspaces and infrastructure

The General profile checks source files, matching tests, and Jest coverage when a repository contains code.
Workspaces and infrastructure repositories keep local launchers in `scripts/`.
The CLI skips Jest for repositories that contain only configuration or skills.
Tool aliases can use declared dependencies without local source files.

The CLI treats files in `src/`, `tests/`, or `scripts/` as code.
It also treats local package scripts as code.
Use `src/` for implementation modules and `scripts/` for launchers.

## Workflow runners

The `private` profile requires `centos10-node26` for CI and both GHCR jobs.
Public repositories use `ubuntu-latest` and the standard Node.js setup.
Private jobs use the tools installed on the runner.
Private CI requires checkout v7, npm ci, and npm test in that order.
It allows approved reporting commands and declared scripts under the shared CI rules.
The private GHCR template requires configure-buildx and the arc-buildkit builder.

The private profile selects the runner and restricts npm publication.
Validation does not compare GitHub or SQL visibility with the profile.

GitHub assigns runners before validation starts.
Allow only approved private repositories in the ARC runner group settings.

[Return to documentation](README.md).
