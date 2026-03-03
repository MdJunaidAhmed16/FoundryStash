# Test Writer

Writes unit and integration tests for your code — happy paths, edge cases, and error conditions. Auto-detects Jest or Vitest from your project config.

## Usage

```
/test-writer
```

Or: *"write tests for this function"* / *"add test coverage for this file"*

## What it covers

- **Happy path** — expected inputs produce expected outputs
- **Edge cases** — empty, null, zero, boundary values
- **Error conditions** — invalid input, thrown exceptions
- **Async behavior** — resolved and rejected promises

## Follows best practices

- Arrange-Act-Assert structure
- One assertion per test
- Descriptive test names
- Mocks external dependencies (DB, API, filesystem)
- Tests behavior, not implementation

## Example output

```typescript
describe('slugify', () => {
  it('converts spaces to hyphens', () => {
    expect(slugify('Hello World')).toBe('hello-world')
  })

  it('converts to lowercase', () => {
    expect(slugify('UPPER CASE')).toBe('upper-case')
  })

  it('handles empty string', () => {
    expect(slugify('')).toBe('')
  })

  it('handles multiple consecutive spaces', () => {
    expect(slugify('a  b')).toBe('a-b')
  })
})
```

## Install

```bash
npx foundrystash install test-writer
```

## License

MIT
