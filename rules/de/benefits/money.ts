// Rounding as the benefit laws order it. The small push keeps the dust of binary numbers from turning 0.5 into 0.49999.

const PUSH = 10 ** -7;

/** Whole euros, from 50 cents on upwards (section 11 (2) BKGG, annex 3 WoGG). */
export const wholeEuros = (amount: number): number => Math.floor(amount + 0.5 + PUSH);

/** Two places, from half a cent on upwards (section 41 (2) SGB II). */
export const cents = (amount: number): number => Math.floor(amount * 100 + 0.5 + PUSH) / 100;

export const sum = (amounts: readonly number[]): number => amounts.reduce((total, amount) => total + amount, 0);
