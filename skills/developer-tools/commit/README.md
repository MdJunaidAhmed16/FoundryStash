# Git Commit Message

Generates clear, conventional commit messages by analyzing your staged git changes.

## Usage

```
/commit
```

Or just ask Claude: *"create a commit message for these changes"*

## What it does

- Reads your staged diff automatically
- Picks the right commit type (`feat`, `fix`, `refactor`, etc.)
- Infers the scope from changed files
- Writes a subject line in imperative mood under 72 chars
- Adds a body only when the change needs explanation
- Asks for confirmation before committing

## Example output

```
feat(auth): add GitHub OAuth sign-in flow

Users can now sign in with their GitHub account. Session is persisted
using Auth.js with the Drizzle adapter.
```

## Install

```bash
npx foundrystash install commit
```

## License

MIT
