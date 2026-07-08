import { describe, it, expect } from 'vitest';
import { formatPaise } from './money';

describe('formatPaise', () => {
  it('formats a simple thousands amount', () => {
    expect(formatPaise(118000)).toBe('₹1,180');
  });
  it('uses Indian lakh grouping', () => {
    expect(formatPaise(12345600)).toBe('₹1,23,456');
  });
  it('matches the mockup values', () => {
    expect(formatPaise(487200)).toBe('₹4,872');
    expect(formatPaise(621000)).toBe('₹6,210');
  });
  it('shows paise decimals only when non-zero', () => {
    expect(formatPaise(118050)).toBe('₹1,180.50');
    expect(formatPaise(52200)).toBe('₹522');
  });
  it('handles zero and small amounts', () => {
    expect(formatPaise(0)).toBe('₹0');
    expect(formatPaise(500)).toBe('₹5');
  });
  it('handles crore-scale grouping', () => {
    expect(formatPaise(1000000000)).toBe('₹1,00,00,000');
  });
  it('is safe against bad input', () => {
    expect(formatPaise(NaN)).toBe('₹0');
  });
});