# Pull Request Description Skill

When the user asks to write a PR description or says `/pr-description`, generate a complete, well-structured pull request description.

## Steps

1. Run `git log main..HEAD --oneline` to see the commits on this branch
2. Run `git diff main...HEAD --stat` to see which files changed
3. Run `git diff main...HEAD` to understand what changed and why

## Output Format

```markdown
## Summary
<2-4 bullet points describing what this PR does at a high level>

## Motivation
<1-2 sentences: why is this change needed?>

## Changes
<Bullet list of specific technical changes made>

## Screenshots
<If UI changes: mention that screenshots should be added here>

## Test plan
- [ ] <specific thing to manually verify>
- [ ] <another thing to verify>
- [ ] <edge case to check>

## Notes for reviewers
<Optional: anything the reviewer should pay special attention to>
```

## Rules

- **Summary**: focus on WHAT, not HOW — what does the user/system get from this?
- **Motivation**: the WHY — what problem does this solve?
- **Test plan**: make items concrete and checkable, not vague like "test it works"
- **Tone**: professional but not robotic — write like a human developer explaining their work
- **Length**: proportional to the size of the change — don't over-explain a 5-line fix

## Example

```markdown
## Summary
- Add user authentication via GitHub OAuth
- Persist login sessions across page refreshes
- Redirect unauthenticated users to sign-in page

## Motivation
Users need to sign in to submit and manage their skills. This implements
the authentication layer that gates the dashboard.

## Changes
- Install `next-auth@beta` and `@auth/drizzle-adapter`
- Add `src/lib/auth/auth.ts` with GitHub provider config
- Add `src/app/api/auth/[...nextauth]/route.ts`
- Add session middleware to dashboard layout

## Test plan
- [ ] Sign in with GitHub redirects to dashboard
- [ ] Session persists after browser refresh
- [ ] Unauthenticated `/dashboard` redirects to `/auth/signin`
- [ ] Sign out clears session
```
