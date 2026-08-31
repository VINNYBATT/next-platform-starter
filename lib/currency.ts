/**
 * Currency-aware money handling.
 *
 * Every monetary value in the product must carry an explicit currency —
 * see MASTER PROMPT §40. We never assume 1 BRL == 1 USD == 1 unit of
 * anything. Amounts are stored/passed as integer minor units (cents) to
 * avoid floating point drift in bankroll math.
 */

export type CurrencyCode = 'USD' | 'BRL' | 'EUR' | 'GBP' | 'ARS';

export interface Money {
  /** Integer amount in minor units (e.g. cents). */
  amount: number;
  currency: CurrencyCode;
}

export const SUPPORTED_CURRENCIES: CurrencyCode[] = ['USD', 'BRL', 'EUR', 'GBP', 'ARS'];

const LOCALE_BY_CURRENCY: Record<CurrencyCode, string> = {
  USD: 'en-US',
  BRL: 'pt-BR',
  EUR: 'de-DE',
  GBP: 'en-GB',
  ARS: 'es-AR',
};

export function money(amountMajorUnits: number, currency: CurrencyCode): Money {
  return { amount: Math.round(amountMajorUnits * 100), currency };
}

export function toMajorUnits(m: Money): number {
  return m.amount / 100;
}

export function formatMoney(m: Money, locale?: string): string {
  return new Intl.NumberFormat(locale ?? LOCALE_BY_CURRENCY[m.currency], {
    style: 'currency',
    currency: m.currency,
    maximumFractionDigits: 2,
  }).format(toMajorUnits(m));
}

/** Guards against accidentally combining amounts in different currencies. */
export function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency) {
    throw new Error(
      `Currency mismatch: cannot combine ${a.currency} with ${b.currency} without an explicit, sourced FX rate.`,
    );
  }
}

export function addMoney(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return { amount: a.amount + b.amount, currency: a.currency };
}

export function subtractMoney(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return { amount: a.amount - b.amount, currency: a.currency };
}

export function multiplyMoney(a: Money, factor: number): Money {
  return { amount: Math.round(a.amount * factor), currency: a.currency };
}
