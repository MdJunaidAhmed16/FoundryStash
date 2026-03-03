# Pull Request Description

Writes a complete, structured pull request description by analyzing your branch diff against main.

## Usage

```
/pr-description
```

Or: *"write a PR description for this branch"*

## What it generates

- **Summary** — high-level bullets of what the PR does
- **Motivation** — why the change is needed
- **Changes** — specific technical changes made
- **Test plan** — concrete, checkable items for reviewers
- **Notes** — anything reviewers should pay special attention to

## Example output

```markdown
## Summary
- Add GitHub OAuth authentication
- Persist sessions with Drizzle adapter

## Motivation
Users need to sign in to submit and manage skills.

## Test plan
- [ ] Sign in with GitHub works end-to-end
- [ ] Session persists on page refresh
- [ ] Unauthenticated /dashboard redirects to sign-in
```

## Install

```bash
npx foundrystash install pr-description
```

## License

MIT
