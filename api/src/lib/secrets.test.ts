import { resolveAuthSecret, matchesSecret } from './secrets';

const strong = 'x'.repeat(40);

describe('resolveAuthSecret', () => {
  it('falls back to a dev secret outside production', () => {
    expect(resolveAuthSecret({ NODE_ENV: 'development' })).toMatch(/dev/);
  });

  it('refuses to start in production without a secret', () => {
    expect(() => resolveAuthSecret({ NODE_ENV: 'production' })).toThrow(/must be set/);
  });

  it('refuses placeholder and short secrets in production', () => {
    expect(() => resolveAuthSecret({ NODE_ENV: 'production', BETTER_AUTH_SECRET: 'CHANGE_ME_32_CHARS' })).toThrow(/placeholder/);
    expect(() => resolveAuthSecret({ NODE_ENV: 'production', BETTER_AUTH_SECRET: 'short' })).toThrow(/placeholder/);
  });

  it('accepts BETTER_AUTH_SECRET, or JWT_SECRET for older installs', () => {
    expect(resolveAuthSecret({ NODE_ENV: 'production', BETTER_AUTH_SECRET: strong })).toBe(strong);
    expect(resolveAuthSecret({ NODE_ENV: 'production', JWT_SECRET: strong })).toBe(strong);
  });
});

describe('matchesSecret', () => {
  it('is false when no secret is configured, even with no header', () => {
    expect(matchesSecret(undefined, undefined)).toBe(false);
    expect(matchesSecret('', '')).toBe(false);
  });

  it('compares the provided value', () => {
    expect(matchesSecret('abc', 'abc')).toBe(true);
    expect(matchesSecret('abd', 'abc')).toBe(false);
    expect(matchesSecret('abcd', 'abc')).toBe(false);
    expect(matchesSecret(['abc'], 'abc')).toBe(false);
  });
});
