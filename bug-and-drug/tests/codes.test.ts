import { describe, expect, it } from 'vitest';
import { cleanCode, parseCodes } from '../lib/server/codes';

describe('access codes', () => {
  it('reads codes and limits from the hosting setting', () => {
    const m = parseCodes(' wardround:100, Guide-2026:5 ,FRIENDS, ab ');
    expect([...m.entries()]).toEqual([['WARDROUND', 100], ['GUIDE2026', 5], ['FRIENDS', null]]);
  });
  it('matches a typed code however it is spaced or cased', () => {
    expect(cleanCode(' ward round ')).toBe('WARDROUND');
    expect(cleanCode('guide-2026')).toBe('GUIDE2026');
    expect(cleanCode(42)).toBe('');
  });
  it('an empty setting means no codes work', () => {
    expect(parseCodes(undefined).size).toBe(0);
  });
});
