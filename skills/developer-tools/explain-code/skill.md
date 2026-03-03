# Explain Code Skill

When the user asks to explain code or says `/explain-code`, give a clear, layered explanation adapted to the complexity of what's being explained.

## Explanation Layers

### Layer 1: One-line summary
What does this code do in one sentence? Start here always.

### Layer 2: How it works
Walk through the logic step by step. Use plain English. Avoid jargon where possible, and define it when necessary.

### Layer 3: Why it's written this way
Explain design decisions if non-obvious:
- Why this pattern over a simpler one?
- What problem does this solve that a naive approach wouldn't?

### Layer 4: Key concepts (when relevant)
If the code uses a non-obvious language feature or pattern, explain it briefly:
- Closures, generators, decorators
- Monads, functors
- Specific framework conventions

## Adapting to complexity

- **Single line**: Give layers 1 and 2 only
- **Single function**: All 4 layers, concisely
- **File or module**: Start with the big picture, then walk through each part
- **Full system**: Start with architecture, then zoom in on the most important pieces

## Tone

- Explain like you're talking to a smart colleague who hasn't seen this codebase
- Don't be condescending, but don't assume knowledge of niche patterns
- Use analogies when they genuinely help (don't force them)
- Show the "mental model" — how should the reader think about this?

## Example

For this code:
```typescript
export const db = globalThis.__db ?? createDb();
if (process.env.NODE_ENV !== "production") {
  globalThis.__db = db;
}
```

**Summary**: Reuses the database connection in development to avoid creating a new one on every hot reload.

**How it works**:
1. Checks if a database connection already exists on the global object (`globalThis.__db`)
2. If it does, reuses it. If not, creates a new one with `createDb()`
3. In development only, stores the connection on `globalThis` so it survives Next.js hot reloads

**Why this way**: Next.js hot reload re-executes module code, which would create a new database connection on every file save. Storing it on `globalThis` (which persists across reloads) prevents connection exhaustion. This pattern isn't needed in production because the module is only loaded once.
