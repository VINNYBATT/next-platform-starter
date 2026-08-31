import { describe, expect, it } from 'vitest';
import { addMoney, money, multiplyMoney, subtractMoney, toMajorUnits } from '@/lib/currency';

describe('currency utilities', () => {
  it('stores amounts as integer minor units', () => {
    const m = money(19.99, 'USD');
    expect(m.amount).toBe(1999);
    expect(toMajorUnits(m)).toBeCloseTo(19.99, 10);
  });

  it('refuses to combine different currencies', () => {
    const usd = money(10, 'USD');
    const brl = money(10, 'BRL');
    expect(() => addMoney(usd, brl)).toThrow(/currency mismatch/i);
  });

  it('adds and subtracts same-currency amounts correctly', () => {
    const a = money(10, 'EUR');
    const b = money(2.5, 'EUR');
    expect(toMajorUnits(addMoney(a, b))).toBeCloseTo(12.5, 10);
    expect(toMajorUnits(subtractMoney(a, b))).toBeCloseTo(7.5, 10);
  });

  it('multiplies preserving currency', () => {
    const a = money(10, 'GBP');
    const doubled = multiplyMoney(a, 2);
    expect(doubled.currency).toBe('GBP');
    expect(toMajorUnits(doubled)).toBeCloseTo(20, 10);
  });
});
