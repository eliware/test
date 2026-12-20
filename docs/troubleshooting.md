# Troubleshooting

## Check a failure

Read the full diagnostic and rule ID.
The CLI prints the matching rule and its full directive.
Run the failed test path by itself when the error names one test.
Read `coverage/eliware-test.log` for stage, check, and suite timings.
Run `eliware-test --debug-timing` to show those timings on the console.
Use `eliware-test --help` to check valid commands.

## Resolve frequent errors

### The CLI rejects npm

Install npm version 12 or newer.
Run `npm --version` to read the active version.
The CLI also fails when it cannot read that version.
Use `--help` or `--version` when you want information.

### The CLI reports a lock file

The lock prevents overlapping runs in the same coverage directory.
Wait until the active run exits.
GitHub Actions runs wait a maximum of two minutes for the lock.
Local runs fail immediately when an active run owns the lock.

If a lock remains after a crash, check the lock owner and all child processes.
Do not remove a lock based on its age alone.
The CLI can remove a stale lock when it verifies that the owner stopped in the same Linux process namespace.

If the CLI cannot verify termination, stop all runs before manual recovery.
After you confirm that no process uses the directory, remove the stale lock and any stale `eliware-test.lock.guard` directory.
Read [Validation](validation.md#shared-validation-locks) for lock details.

### A profile check fails

Read the full directive that the CLI prints.
Check `package.json.eliware.apply` and the matching profile convention file.
Use only approved exemptions in `package.json.eliware.exempt`.

### Release-note validation reports incomplete Git history

Release-note validation requires the full Git history and all repository tags.
Set `fetch-depth: 0` on `actions/checkout` in GitHub Actions.
If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow --tags`.

### A local environment file fails a path check

Add `.env*`, `!.env.example`, and `!**/.env.example` to the root `.gitignore` file.
Repository discovery skips ignored files and directories.
Keep `.env.example` unignored so validation can inspect it.

### Package validation reports invalid JSON

The pack stage reads the JSON output from npm.
Use `eliware-test --pack` to reproduce package validation locally.
Check the active npm version with `npm --version`.
Do not share raw manifests or credentials when you report the failure.

### A focused test path fails

Pass an existing `.test.*` or `.spec.*` path in `tests/`.
Use a repository-relative path.
Put all test paths before `--`.
Put only supported Jest options after `--`.
Read [Usage](usage.md) for the supported extensions and examples.

### Jest reports a timeout

Each suite has a ten-second limit.
A 15-second watchdog also covers startup and pauses between suites.
Use `--debug-timing` to find the slow suite.

Jest uses worker processes and the cache in `coverage/cache` by default.
Pass `--detectOpenHandles` to find open handles. This option runs Jest in-band.
Close timers, streams, servers, and child processes in the test that creates them.

### Jest exits with passing tests

Check the captured Jest summary and process details in the CLI error.
Read `coverage/jest.log` for the full Jest output.
Check tests and setup files for code that leaves `process.exitCode` set.

### The smoke command fails

Use an existing disposable consumer with dependencies installed.
Run smoke from the source checkout or installed Eliware Test package.
Read [Smoke test](smoke.md) for command details and results.

## Read exit codes

| Code | Meaning                                                     |
| ---- | ----------------------------------------------------------- |
| `0`  | Validation passed.                                          |
| `1`  | CLI input, configuration, or an unclassified error.         |
| `2`  | Jest failed.                                                |
| `3`  | Jest produced unexpected output.                            |
| `4`  | Coverage does not satisfy its required threshold.           |
| `5`  | Lint failed.                                                |
| `6`  | Formatting failed.                                          |
| `7`  | npm audit failed.                                           |
| `8`  | The npm outdated command failed or returned invalid output. |
| `9`  | Package validation failed.                                  |
| `10` | Typecheck failed.                                           |
| `11` | Build failed.                                               |
| `12` | A convention check failed.                                  |

When multiple checks fail, the CLI returns the highest code.

## Share safe diagnostics

Record the command and Node.js version.
Share the full diagnostic after you remove private values.
Do not share credentials, tokens, private environment values, coverage files, or generated output.
The CLI redacts known secret patterns from child-process output.
This redaction cannot find all secrets.

[Return to documentation](README.md).
