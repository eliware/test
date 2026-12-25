# Profiles

## Publication profiles

Add `ghcr-published` to an infrastructure repository when it publishes a container image.
Infrastructure repositories also require `private`.
The profile requires a root `Dockerfile` and the canonical `.github/workflows/ghcr.yaml`.
Select the public or private template using the `private` profile.
The [workflow templates](../specs/workflows/README.md) identify both files.

Use `npm-published` when the repository publishes an npm package.
The npm publishing workflow uses GitHub-hosted runners for trusted publishing.

Profiles identify a repository type and select its deterministic checks.
Set the profiles in `package.json.eliware.apply`.
@eliware/test does not infer profiles from repository files.
All repositories must apply `general`.
Use `general` alone when no other profile fits.

Use this table to select profiles:

| Profile          | Select it for                                                     |
| ---------------- | ----------------------------------------------------------------- |
| `general`        | Every repository.                                                 |
| `workspace`      | A private repository that contains task skills and role guidance. |
| `library`        | A shared code library published to npm.                           |
| `application`    | The base profile for an application repository.                   |
| `cli`            | An application with a command-line interface.                     |
| `web`            | An application with a web interface.                              |
| `discord`        | A Discord bot or application.                                     |
| `database`       | An application or workspace with database requirements.           |
| `infrastructure` | A private repository that defines infrastructure.                 |
| `npm-published`  | A repository that publishes an npm package.                       |
| `ghcr-published` | A repository that publishes an image to GHCR.                     |
| `private`        | A repository that has private visibility.                         |

## Follow profile combinations

Read [profile-combinations.yaml](../specs/conventions/ordering/profile-combinations.yaml) for required and prohibited profiles.
The planner rejects invalid profile lists before it discovers checks.

## Add application profiles

Apply `application` when the repository contains an application.
Add one or more application profiles for its interfaces:

- `cli` for a command-line application.
- `web` for a web application.
- `discord` for a Discord bot or application.

Read the [central policy](../specs/conventions/ordering/profile-combinations.yaml) to confirm required profiles.
You can combine these profiles when the central policy allows them.

## Add the database profile

Apply `database` when runtime code reads or writes stored data.
The profile requires `application` or `workspace`.
Read the central policy before you combine it with other profiles.
For MySQL, use the [standard environment names](validation.md#database-profile). D1 bindings use no MySQL credentials.

## Add publication profiles

Apply `npm-published` for npm publication rules.
Apply `ghcr-published` when GHCR image publication rules apply.

A private repository can apply `ghcr-published`.

Read the central policy before you combine npm-published or ghcr-published with other profiles.
Apply `npm-published` with `application` or `library`.
An npm package must include `specs/` in `package.json.files`.
The package check runs only when `npm-published` applies.

## Add the private profile

Apply `private` to identify a private repository.
Read the [central policy](../specs/conventions/ordering/profile-combinations.yaml) to confirm when this profile is required.
Read the central policy to confirm that `private` can combine with the selected profiles.

## Use canonical order

List profiles in this order:

```text
general
workspace
library
application
database
cli
web
discord
infrastructure
npm-published
ghcr-published
private
```

Include only applicable profiles.
Use `general` first.
List each required profile before the profile that requires it.

## Example profile lists

A private workspace can use this list:

```json
["general", "workspace", "private"]
```

A private workspace with database code can use this list:

```json
["general", "workspace", "database", "private"]
```

Workspaces with code use the same Jest and coverage rules as applications.
Workspaces without scripts or code can omit `src/` and `tests/`.
Infrastructure repositories follow the same rules when they contain code.
Keep their local launchers in `scripts/`.

A CLI package published to npm can use this list:

```json
["general", "application", "cli", "npm-published"]
```

## Read profile rules

@eliware/test runs deterministic checks for selected profiles.
It does not run semantic checks.
Read the deterministic file for the exact enforced rules.
Read the semantic file for the rules that the CLI does not enforce.

| Profile        | Deterministic rules                                                                         | Semantic rules                                                                    |
| -------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| General        | [general-deterministic.yaml](../specs/conventions/general-deterministic.yaml)               | [general-semantic.yaml](../specs/conventions/general-semantic.yaml)               |
| Workspace      | [workspace-deterministic.yaml](../specs/conventions/workspace-deterministic.yaml)           | [workspace-semantic.yaml](../specs/conventions/workspace-semantic.yaml)           |
| Library        | [library-deterministic.yaml](../specs/conventions/library-deterministic.yaml)               | [library-semantic.yaml](../specs/conventions/library-semantic.yaml)               |
| Application    | [application-deterministic.yaml](../specs/conventions/application-deterministic.yaml)       | [application-semantic.yaml](../specs/conventions/application-semantic.yaml)       |
| Database       | [database-deterministic.yaml](../specs/conventions/database-deterministic.yaml)             | [database-semantic.yaml](../specs/conventions/database-semantic.yaml)             |
| CLI            | [cli-deterministic.yaml](../specs/conventions/cli-deterministic.yaml)                       | [cli-semantic.yaml](../specs/conventions/cli-semantic.yaml)                       |
| Web            | [web-deterministic.yaml](../specs/conventions/web-deterministic.yaml)                       | [web-semantic.yaml](../specs/conventions/web-semantic.yaml)                       |
| Discord        | [discord-deterministic.yaml](../specs/conventions/discord-deterministic.yaml)               | [discord-semantic.yaml](../specs/conventions/discord-semantic.yaml)               |
| Infrastructure | [infrastructure-deterministic.yaml](../specs/conventions/infrastructure-deterministic.yaml) | [infrastructure-semantic.yaml](../specs/conventions/infrastructure-semantic.yaml) |
| npm published  | [npm-published-deterministic.yaml](../specs/conventions/npm-published-deterministic.yaml)   | [npm-published-semantic.yaml](../specs/conventions/npm-published-semantic.yaml)   |
| GHCR published | [ghcr-published-deterministic.yaml](../specs/conventions/ghcr-published-deterministic.yaml) | [ghcr-published-semantic.yaml](../specs/conventions/ghcr-published-semantic.yaml) |
| Private        | [private-deterministic.yaml](../specs/conventions/private-deterministic.yaml)               | [private-semantic.yaml](../specs/conventions/private-semantic.yaml)               |

Read the [ordering rules](../specs/conventions/ordering/README.md) for rules that use more than one profile.

[Return to documentation](README.md).
