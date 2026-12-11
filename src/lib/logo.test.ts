import { describe, expect, it } from 'vitest';
import { resolveLogoSrc } from './logo';

describe('resolveLogoSrc', () => {
  it('prefers the uploaded logo over a settings URL', () => {
    expect(resolveLogoSrc(true, 'https://cdn.example.com/logo.png')).toBe('/logo');
  });

  it('falls back to the settings URL when nothing is uploaded', () => {
    expect(resolveLogoSrc(false, 'https://cdn.example.com/logo.png')).toBe(
      'https://cdn.example.com/logo.png'
    );
  });

  it('returns null when there is no logo at all', () => {
    expect(resolveLogoSrc(false, null)).toBe(null);
    expect(resolveLogoSrc(false, '')).toBe(null);
    expect(resolveLogoSrc(false, undefined)).toBe(null);
  });
});
