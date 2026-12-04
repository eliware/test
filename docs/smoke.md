# Smoke test

Use the smoke command to test a package tarball in a consumer repository.
Run the command from the Eliware Test checkout or an installed package directory.

## Prepare a consumer

Smoke operates on the target repository that you select.
If you want isolation, use a temporary consumer worktree.
Install the consumer dependencies and create its lockfile before smoke.
Do not select the source checkout or one of its child directories.

## Run smoke

Pass the consumer path with `--target`:

```text
npm run smoke -- --target <consumer-path>
```

The command packs the current Eliware Test package.
It installs that tarball in the consumer's local `node_modules`.
It does not save a dependency or rewrite the lockfile.
It verifies the installed package name and version.
It then runs the consumer's `npm test` command.

It creates temporary working files in the Eliware Test checkout.
It removes those files after smoke completes when their identity is unchanged.
It leaves them untouched when it cannot verify their identity.

## Read smoke results

The command prints `Smoke passed` when the package install and consumer test succeed.
It prints `Tarball consumer smoke failed` when a step fails.
Smoke success means that the consumer test passed.

[Return to documentation](README.md).
