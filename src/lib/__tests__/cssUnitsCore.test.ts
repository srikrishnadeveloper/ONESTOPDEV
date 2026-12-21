import { describe, it, expect } from 'vitest';
import {
  convertAbsolute,
  pxToRem,
  remToPx,
  pxToViewport,
  viewportToPx,
  roundDisplay,
} from '../cssUnitsCore';

describe('convertAbsolute (CSS spec: 96px per inch)', () => {
  it('1 inch is exactly 96px per the CSS spec', () => {
    expect(convertAbsolute(1, 'in', 'px')).toBeCloseTo(96, 10);
  });

  it('1pt is exactly 4/3 px (72pt per inch)', () => {
    expect(convertAbsolute(1, 'pt', 'px')).toBeCloseTo(96 / 72, 10);
  });

  it('1pc is exactly 16px (12pt)', () => {
    expect(convertAbsolute(1, 'pc', 'px')).toBeCloseTo(16, 10);
  });

  it('1cm converts to 37.795px (spec reference value)', () => {
    expect(convertAbsolute(1, 'cm', 'px')).toBeCloseTo(37.7952755906, 6);
  });

  it('identity conversion round-trips', () => {
    expect(convertAbsolute(42, 'px', 'px')).toBe(42);
  });

  it('round-trips px→mm→px with fp tolerance', () => {
    const mm = convertAbsolute(100, 'px', 'mm')!;
    expect(convertAbsolute(mm, 'mm', 'px')).toBeCloseTo(100, 8);
  });

  it('rejects unknown units honestly', () => {
    expect(convertAbsolute(1, 'px', 'vw')).toBeNull();
    expect(convertAbsolute(1, 'rem', 'px')).toBeNull();
  });

  it('rejects non-finite input', () => {
    expect(convertAbsolute(NaN, 'px', 'cm')).toBeNull();
    expect(convertAbsolute(Infinity, 'px', 'cm')).toBeNull();
  });
});

describe('px/rem conversion', () => {
  it('16px is 1rem at default root size', () => {
    expect(pxToRem(16)).toBe(1);
  });

  it('respects custom root font size', () => {
    expect(pxToRem(20, 10)).toBe(2);
  });

  it('round-trips through both directions', () => {
    expect(remToPx(pxToRem(24)!)!).toBeCloseTo(24, 10);
  });

  it('rejects zero/negative root size honestly', () => {
    expect(pxToRem(16, 0)).toBeNull();
    expect(pxToRem(16, -5)).toBeNull();
  });
});

describe('viewport units', () => {
  it('50vw of a 1200px viewport is 600px', () => {
    expect(viewportToPx(50, 1200)).toBe(600);
  });

  it('inverse direction agrees', () => {
    expect(pxToViewport(600, 1200)).toBe(50);
  });

  it('rejects zero viewport', () => {
    expect(pxToViewport(100, 0)).toBeNull();
  });
});

describe('roundDisplay', () => {
  it('rounds to 4 digits by default', () => {
    expect(roundDisplay(1 / 3)).toBe(0.3333);
  });

  it('handles float noise', () => {
    expect(roundDisplay(0.1 + 0.2)).toBe(0.3);
  });
});
