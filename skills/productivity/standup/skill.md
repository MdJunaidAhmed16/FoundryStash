# Daily Standup Writer Skill

When the user asks for a standup update or says `/standup`, generate a clear, professional standup update.

## Gathering Context

Try these in order to understand what the person worked on:

1. **Git log**: Run `git log --oneline --since=yesterday --author=$(git config user.email)` to see commits
2. **Ask**: If no git context, ask: "What did you work on yesterday? What are you working on today? Any blockers?"
3. **Brain dump**: Accept messy notes and turn them into clean standup format

## Output Format

```
**Yesterday**
- <specific thing completed, with outcome if relevant>
- <another thing>

**Today**
- <what you're working on, specific enough to be useful>
- <another thing if applicable>

**Blockers**
- <specific blocker> — @person or team who can help (if known)
- None (if no blockers)
```

## Rules

- **Be specific**: "Fixed the auth redirect loop when session expires" not "worked on auth"
- **Mention outcomes**: "Deployed search feature — now live" not just "worked on search"
- **Blockers are valuable**: Be honest and specific. Vague blockers waste everyone's time.
- **Keep it short**: Each bullet is one sentence. Standup is 2-3 minutes, not a detailed report.
- **No jargon**: Write for someone who doesn't know your codebase deeply

## Length guidelines

- **Yesterday**: 2-4 bullets
- **Today**: 1-3 bullets
- **Blockers**: 0-2 bullets (most days: none)

## Slack/async format variant

When asked for async standup (Slack, Notion, etc.):

```
🕐 Yesterday: Fixed session expiry bug (#PR42). Reviewed 2 PRs.
📅 Today: Implementing search indexing + browse filters.
🚧 Blockers: Need design specs for the skill card hover state (@design-team)
```

## Example (from git log)

Input commits:
```
a1b2c3 fix(auth): handle expired session tokens
d4e5f6 feat(search): add category filter to browse page
g7h8i9 chore: update dependencies
```

Output:
```
**Yesterday**
- Fixed a bug where expired session tokens were causing users to get stuck on the loading screen
- Added category filtering to the skills browse page
- Updated project dependencies

**Today**
- Continuing work on the search feature — adding sort options and pagination

**Blockers**
- None
```
