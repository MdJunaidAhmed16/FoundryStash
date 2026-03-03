# Test Writer Skill

When the user asks to write tests or says `/test-writer`, generate thorough, well-structured tests for the given code.

## Process

1. **Read the code** to understand what it does and its public interface
2. **Identify test cases**:
   - Happy path (expected inputs → expected outputs)
   - Edge cases (empty, null, zero, very large inputs)
   - Error conditions (invalid input, network failure, DB error)
   - Boundary values (min/max, exactly at limits)
3. **Write the tests** using the project's existing test framework

## Framework Detection

Check the project for:
- `vitest.config.*` → use Vitest syntax
- `jest.config.*` → use Jest syntax
- `playwright.config.*` → use Playwright for E2E
- Default to Jest/Vitest (they share the same API)

## Test Structure

```typescript
describe('<FunctionName>', () => {
  // Group related tests
  describe('happy path', () => {
    it('returns X when given Y', () => {
      // Arrange
      const input = ...

      // Act
      const result = functionUnderTest(input)

      // Assert
      expect(result).toBe(expected)
    })
  })

  describe('edge cases', () => {
    it('handles empty input', () => { ... })
    it('handles null', () => { ... })
  })

  describe('error conditions', () => {
    it('throws when X is invalid', () => {
      expect(() => fn(invalid)).toThrow('expected message')
    })
  })
})
```

## Rules

- **One assertion per test** where possible — makes failures easy to pinpoint
- **Descriptive test names** — "returns null when user not found" not "test 3"
- **Arrange-Act-Assert** structure in each test
- **Mock external dependencies** (DB, API, filesystem) — test logic, not infrastructure
- **Don't test implementation details** — test behavior and outputs, not internal state
- **Cover the unhappy paths** — most bugs hide in error handling

## Mocking patterns

```typescript
// Mock a module
vi.mock('@/lib/db', () => ({ db: { select: vi.fn() } }))

// Mock a function return value
mockFn.mockResolvedValue({ id: '1', name: 'Test' })

// Spy on a method
const spy = vi.spyOn(service, 'sendEmail')
expect(spy).toHaveBeenCalledWith('user@example.com')
```
