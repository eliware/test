# Smoke test

Use the smoke command to test a package tarball in a consumer repository.
Run the command from the @eliware/test checkout or an installed package directory.

## Prepare a consumer

Smoke operates on the target repository that you select.
If you want isolation, use a temporary consumer worktree.
Install the consumer dependencies and create its lockfile before smoke.
The consumer must declare `@eliware/test` and an npm test script.
Do not select the source checkout or one of its child directories.

## Run smoke

Pass the consumer path with `--target`:

```text
npm run smoke -- --target <consumer-path>
```

The command packs the current @eliware/test package.
It installs that tarball in the consumer's local `node_modules`.
It does not save a dependency or rewrite the lockfile.
It verifies the installed package name and version.
It then runs the consumer's `npm test` command.

It creates temporary working files in the @eliware/test checkout.
It removes those files after smoke completes when their identity is unchanged.
It leaves them untouched when it cannot verify their identity.

## Recovery snapshots

Smoke saves each target directory before it changes the installed package.
Each captured directory has a limit of 100,000 entries and 256 MiB of file data.
Smoke copies symbolic links as links and does not copy their targets.
Smoke stops before package installation if a snapshot exceeds one limit.
Smoke removes recovery data when capture fails.
If cleanup also fails, the error reports the snapshot path.

Before restoration, smoke checks existing parent paths from the target root to each captured path.
It stops restoration when a parent path is a symbolic link or is not a directory.
If identity checks or restoration fail, smoke retains recovery data and reports its location.

## Read smoke results

The command prints `Smoke passed` when the package install and consumer test succeed.
It prints `Tarball consumer smoke failed` when a step fails.
Smoke success means that the consumer test passed.

[Return to documentation](README.md).
