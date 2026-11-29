import { describe, expect, it } from 'vitest';
import { formatRelativeTime, formatUnreadBadge, isSafeInternalLink } from './format';

describe('formatRelativeTime', () => {
  const now = new Date('2026-11-29T12:00:00.000Z');

  it.each([
    ['2026-11-29T11:59:30.000Z', 'agora'],
    ['2026-11-29T11:55:00.000Z', 'há 5 min'],
    ['2026-11-29T09:00:00.000Z', 'há 3 h'],
    ['2026-11-28T11:00:00.000Z', 'ontem'],
    ['2026-11-25T12:00:00.000Z', 'há 4 dias'],
  ])('formats %s as %s', (iso, expected) => {
    expect(formatRelativeTime(iso, now)).toBe(expected);
  });

  it('treats future dates as now', () => {
    expect(formatRelativeTime('2026-11-29T12:05:00.000Z', now)).toBe('agora');
  });

  it('falls back to a short date after a week', () => {
    expect(formatRelativeTime('2026-11-01T12:00:00.000Z', now)).toMatch(/01/);
  });

  it('returns an empty string for invalid dates', () => {
    expect(formatRelativeTime('not-a-date', now)).toBe('');
  });
});

describe('isSafeInternalLink', () => {
  it('accepts app-relative paths only', () => {
    expect(isSafeInternalLink('/minhas-propostas')).toBe(true);
    expect(isSafeInternalLink('//evil.com')).toBe(false);
    expect(isSafeInternalLink('https://evil.com')).toBe(false);
    expect(isSafeInternalLink(null)).toBe(false);
    expect(isSafeInternalLink(undefined)).toBe(false);
  });
});

describe('formatUnreadBadge', () => {
  it('caps the badge at 9+', () => {
    expect(formatUnreadBadge(3)).toBe('3');
    expect(formatUnreadBadge(10)).toBe('9+');
  });
});
