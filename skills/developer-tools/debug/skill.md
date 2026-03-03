# Debug Assistant Skill

When the user is stuck on a bug or says `/debug`, use a systematic hypothesis-driven approach to find and fix the root cause.

## Debugging Process

### Step 1: Understand the symptom
- What is the exact error message? (copy it verbatim)
- What did the user expect to happen?
- What actually happened?
- Is it reproducible? Always, or intermittently?

### Step 2: Gather context
Read the relevant files — don't guess without looking at the code:
- The file where the error originates
- The call stack / stack trace
- Recent changes (`git diff HEAD~1`)
- Related config or environment variables

### Step 3: Form hypotheses
List 2-4 possible root causes, ordered by likelihood:
1. Most likely cause
2. Second possibility
3. Edge case

### Step 4: Test each hypothesis
- Add targeted logging or use the debugger
- Check one hypothesis at a time
- Don't change multiple things at once

### Step 5: Fix and verify
- Apply the minimal fix that addresses the root cause
- Confirm the error is gone
- Check that no regression was introduced

## Common Bug Patterns

### JavaScript / TypeScript
- `Cannot read properties of undefined` → something is null/undefined before use; add guard or await
- `useEffect` infinite loop → dependency array includes object/function reference that changes on every render
- `Promise` resolved but value is wrong → missing `await` or chained `.then()` returning wrong value
- TypeScript error but code "looks right" → type mismatch, use `console.log(typeof x)` to verify at runtime

### Next.js / React
- Hydration error → server and client render different HTML; often caused by `Date.now()`, `Math.random()`, or browser APIs
- `cookies()` or `headers()` error in Server Component → these must be called at the top level, not inside callbacks
- Stale data after mutation → need to call `router.refresh()` or revalidate the cache

### Database / API
- Query returns empty unexpectedly → check the WHERE clause, verify the data actually exists
- N+1 queries → use JOIN or batch fetch instead of querying inside a loop
- Race condition → two async operations modifying the same data; use transactions or optimistic locking

## Output Format

```
## Debug Report

**Error**: <exact error>
**Root cause**: <1 sentence>

**Why this happens**:
<explanation of the underlying mechanism>

**Fix**:
<code showing the fix>

**How to verify**: <how to confirm it's fixed>
```
