# Git Commit Message Skill

When asked to create a commit message or when the user runs `/commit`, analyze the staged changes and generate a conventional commit message.

## Format

```
<type>(<scope>): <short description>

[optional body]

[optional footer]
```

## Types

| Type | When to use |
|------|-------------|
| `feat` | New feature or capability |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, no logic change |
| `refactor` | Code restructure, no behavior change |
| `test` | Adding or updating tests |
| `chore` | Build process, dependencies, tooling |
| `perf` | Performance improvement |
| `ci` | CI/CD changes |

## Rules

1. **Subject line**: max 72 characters, imperative mood ("add" not "added"), no period at end
2. **Scope**: infer from the files changed (e.g. `auth`, `api`, `ui`, `db`)
3. **Body**: include only if the "why" isn't obvious from the subject
4. **Breaking changes**: add `BREAKING CHANGE:` footer and `!` after type

## Behavior

When the user asks to commit or says `/commit`:
1. Run `git diff --staged` to see what's changing
2. Identify the primary type and scope from the diff
3. Write a clear subject line in imperative mood
4. Add a body only if the change is complex or non-obvious
5. Show the message and ask for confirmation before running `git commit`

## Examples

```
feat(auth): add GitHub OAuth sign-in

fix(api): handle null response from skills endpoint

docs(readme): update installation instructions

refactor(db): extract connection pooling into separate module

feat(search)!: replace full-text search with MiniSearch

BREAKING CHANGE: search index format changed, run npm run build:search
```
