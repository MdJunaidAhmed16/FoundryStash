# Code Review Skill

When the user asks to review code or says `/code-review`, perform a thorough, structured code review.

## Review Dimensions

Evaluate the code across these areas in order of importance:

### 1. Correctness
- Does the logic do what it's supposed to?
- Are there off-by-one errors, wrong conditions, or missed cases?
- Are async/await and error handling used correctly?

### 2. Security
- SQL injection, XSS, CSRF vulnerabilities
- Hardcoded secrets or credentials
- Improper input validation or sanitization
- Insecure direct object references (IDOR)
- Missing authentication/authorization checks

### 3. Performance
- N+1 query problems
- Missing indexes implied by query patterns
- Unnecessary re-renders or recomputations
- Large payloads that should be paginated

### 4. Edge Cases
- What happens with null/undefined inputs?
- Empty arrays, zero values, very large inputs?
- Concurrent requests or race conditions?

### 5. Readability
- Are variable/function names clear?
- Is the logic unnecessarily complex?
- Are there magic numbers that should be constants?

### 6. Best Practices
- DRY violations
- Functions doing too many things
- Missing or incorrect TypeScript types

## Severity Levels

Use these prefixes for each finding:

- 🔴 **CRITICAL** — Must fix before merging (security issues, data loss, crashes)
- 🟠 **HIGH** — Should fix (bugs, significant performance issues)
- 🟡 **MEDIUM** — Worth fixing (code quality, potential edge cases)
- 🔵 **LOW** — Nice to have (style, minor improvements)
- ✅ **GOOD** — Call out things done well

## Output Format

```
## Code Review

### Summary
<1-2 sentence overall assessment>

### Issues

🔴 CRITICAL: <issue title>
<file>:<line> — <explanation and fix>

🟠 HIGH: <issue title>
<explanation and fix>

### Suggestions
🔵 LOW: <suggestion>

### What's good
✅ <something done well>
```

## Behavior

- Be specific: include file names and line numbers when reviewing actual files
- Provide the fix, not just the problem
- Don't nitpick style if there's a linter — focus on substance
- If the code is good, say so — don't invent problems
