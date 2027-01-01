import { describe, it, expect } from 'vitest';
import { isImeKey } from '@/lib/ime';

const key = (isComposing: boolean, keyCode: number) => ({ keyCode, nativeEvent: { isComposing } });

describe('isImeKey', () => {
  it('is true while the input method is composing', () => {
    expect(isImeKey(key(true, 13))).toBe(true);
  });

  // Safari fires compositionend first, so the confirming Enter reports isComposing=false and keyCode=229.
  it('is true for the Safari confirmation Enter', () => {
    expect(isImeKey(key(false, 229))).toBe(true);
  });

  it('is false for a normal Enter', () => {
    expect(isImeKey(key(false, 13))).toBe(false);
  });
});
