# Code Review

Performs a thorough, structured code review covering correctness, security, performance, and readability — with severity levels on every finding.

## Usage

```
/code-review
```

Or: *"review this code"* / *"review the changes in this PR"*

## What it checks

| Area | Examples |
|------|----------|
| Security | SQL injection, XSS, missing auth checks |
| Correctness | Wrong conditions, missed edge cases |
| Performance | N+1 queries, unnecessary re-renders |
| Edge cases | Null inputs, empty arrays, race conditions |
| Readability | Naming, complexity, magic numbers |

## Severity levels

- 🔴 **CRITICAL** — Must fix before merging
- 🟠 **HIGH** — Should fix
- 🟡 **MEDIUM** — Worth fixing
- 🔵 **LOW** — Nice to have
- ✅ **GOOD** — Called out explicitly

## Example output

```
## Code Review

### Summary
Solid implementation overall. One critical security issue to fix.

🔴 CRITICAL: SQL Injection
api/users.ts:14 — String interpolation in query. Use parameterized queries:
db.query('SELECT * FROM users WHERE id = $1', [id])

✅ Good error handling in the auth middleware
```

## Install

```bash
npx foundrystash install code-review
```

## License

MIT
