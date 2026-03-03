# Daily Standup Writer

Generates a clear, concise standup update from your recent git activity or a quick brain dump. Never stare at a blank standup form again.

## Usage

```
/standup
```

Or: *"write my standup"* / *"what should I say in standup today?"*

## How it gathers context

1. Reads your recent git commits automatically
2. Or accepts a quick brain dump of what you did
3. Or asks a few quick questions

## Output

```
**Yesterday**
- Fixed session expiry bug that was logging users out unexpectedly
- Reviewed 2 PRs (#40 and #41)

**Today**
- Implementing full-text search and category filters on the browse page

**Blockers**
- None
```

Also supports async/Slack format with emoji prefixes.

## Works best for

- Daily scrum standups
- Async standup tools (Slack, Geekbot, Range)
- Weekly summaries for your manager
- End-of-day notes

## Install

```bash
npx foundrystash install standup
```

## License

MIT
