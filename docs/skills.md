# Workspace skills

Use the `workspace` profile to validate standard skills stored in a workspace repository's `skills/` directory.
Each skill must use the standard folder structure shown here:

```text
skills/
└── deploy-component/
    ├── SKILL.md
    └── agents/
        └── openai.yaml
```

## Write `SKILL.md`

Start each `SKILL.md` file with YAML frontmatter between two `---` lines.
Set `name` to the skill folder name.

Set `description` to a non-empty summary of the task.

Keep the name at 64 characters or fewer. Use lowercase letters, digits, and single hyphens.

Keep the description at 1024 characters or fewer. Do not use angle brackets or unfinished TODO placeholders.

Use only these frontmatter keys:

- `name` and `description` are required.
- `license`, `allowed-tools`, and `metadata` are optional.

Write non-empty skill instructions in Markdown after the frontmatter.
Replace `[TODO: ...]` placeholders in descriptions and instructions before use.
The validator ignores TODO examples inside fenced code blocks.

## Add `agents/openai.yaml`

Add a valid YAML mapping at `agents/openai.yaml` for every skill.

Set `policy.allow_implicit_invocation` to `false` so the skill only runs when selected explicitly.

Use interface metadata when a compatible client can show it.

## What the workspace check reports

The workspace check discovers skill folders from files under `skills/`.
It reports missing files, invalid YAML, unsupported frontmatter keys, mismatched names, invalid descriptions, and unfinished placeholders with repository-relative paths.
It reads only files from the repository inventory and does not access the Eliware `.github` checkout.

Run `npm test` to run the workspace check with the repository's other selected checks.
Read [Profiles](profiles.md) to learn when to apply the `workspace` profile.
