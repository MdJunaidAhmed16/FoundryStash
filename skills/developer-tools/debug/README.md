# Debug Assistant

Systematically diagnoses bugs using a hypothesis-driven approach — reads the error, traces the execution path, identifies the root cause, and applies a targeted fix.

## Usage

```
/debug
```

Or: *"help me debug this"* / *"why is this error happening?"*

## How it works

1. **Understand** — reads the exact error and what was expected
2. **Gather context** — reads relevant files and recent git changes
3. **Hypothesize** — lists 2-4 possible root causes by likelihood
4. **Test** — checks each hypothesis before changing anything
5. **Fix** — applies the minimal change that resolves the root cause

## Common patterns it catches

- `Cannot read properties of undefined` — null guard missing
- React `useEffect` infinite loops — dependency array issues
- Next.js hydration errors — server/client mismatch
- Missing `await` on async calls
- N+1 database queries
- Race conditions in async code

## Example output

```
## Debug Report

Error: TypeError: Cannot read properties of undefined (reading 'map')

Root cause: `skills` is undefined during the first render before
the fetch completes.

Fix:
const skills = data?.skills ?? []

How to verify: The error should not appear on initial load,
and skills render correctly after fetch.
```

## Install

```bash
npx foundrystash install debug
```

## License

MIT
