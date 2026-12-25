// Income tax by the curve of section 32a EStG, the solidarity surcharge on it, and new curves drawn from their corners.

import type { TaxLaw, Tariff } from "./law.ts";

/** The law measures income in steps of 10,000 euros, so a coefficient of 1,400 is a tax of 14% on the next euro. */
const STEP = 10 ** 4;

/** Income tax of one person, or of a couple taxed together: twice the tax on half of their income (section 32a (5) EStG). */
export function incomeTax(tariff: Tariff, taxableIncome: number, couple: boolean): number {
  return couple ? 2 * taxOnWholeEuros(tariff, taxableIncome / 2) : taxOnWholeEuros(tariff, taxableIncome);
}

/** The law cuts both the income and the tax down to whole euros. */
function taxOnWholeEuros(tariff: Tariff, taxableIncome: number): number {
  return Math.floor(taxAt(tariff, Math.floor(taxableIncome)));
}

function taxAt(tariff: Tariff, x: number): number {
  const { basicAllowance, zone2Limit, zone3Limit, zone4Limit, zone2, zone3, zone4, zone5 } = tariff;
  if (x <= basicAllowance) return 0;
  if (x <= zone2Limit) {
    const y = (x - basicAllowance) / STEP;
    return (zone2[0] * y + zone2[1]) * y;
  }
  if (x <= zone3Limit) {
    const z = (x - zone2Limit) / STEP;
    return (zone3[0] * z + zone3[1]) * z + zone3[2];
  }
  const [rate, takenOff] = x <= zone4Limit ? zone4 : zone5;
  return rate * x - takenOff;
}

/** Solidarity surcharge on the income tax (sections 3 and 4 SolzG): nothing up to an exemption, then phased in. */
export function solidaritySurcharge(law: TaxLaw, tax: number, couple: boolean): number {
  const exemption = couple ? law.solidarityExemptionJoint : law.solidarityExemptionSingle;
  if (tax <= exemption) return 0;
  return Math.min(law.solidarityRate * tax, law.solidarityPhaseInRate * (tax - exemption));
}

/**
 * A curve by its corners, the way programmes and institutes describe it: where each part begins and what the next euro is taxed there.
 * Between the first three corners the rate rises in a straight line.
 */
export type TariffCorners = {
  readonly basicAllowance: number;
  readonly entryRate: number;
  readonly secondZoneFrom: number;
  readonly secondZoneRate: number;
  readonly topRateFrom: number;
  readonly topRate: number;
  readonly highestRateFrom: number;
  readonly highestRate: number;
};

export function cornersOf(tariff: Tariff): TariffCorners {
  return {
    basicAllowance: tariff.basicAllowance,
    entryRate: tariff.zone2[1] / STEP,
    secondZoneFrom: tariff.zone2Limit,
    secondZoneRate: tariff.zone3[1] / STEP,
    topRateFrom: tariff.zone3Limit,
    topRate: tariff.zone4[0],
    highestRateFrom: tariff.zone4Limit,
    highestRate: tariff.zone5[0],
  };
}

/** The curve with these corners. Corners that contradict each other are refused. */
export function tariffFrom(corners: TariffCorners): Tariff {
  const faults = faultsOf(corners);
  if (faults.length > 0) throw new Error(`impossible tax brackets: ${faults.join("; ")}`);
  const { basicAllowance, entryRate, secondZoneFrom, secondZoneRate, topRateFrom, topRate, highestRateFrom, highestRate } = corners;
  const y = (secondZoneFrom - basicAllowance) / STEP;
  const z = (topRateFrom - secondZoneFrom) / STEP;
  const zone2 = [bend(entryRate, secondZoneRate, y), entryRate * STEP] as const;
  const taxAtSecondZone = (zone2[0] * y + zone2[1]) * y;
  const zone3 = [bend(secondZoneRate, topRate, z), secondZoneRate * STEP, taxAtSecondZone] as const;
  const taxAtTopRate = (zone3[0] * z + zone3[1]) * z + taxAtSecondZone;
  const zone4 = [topRate, topRate * topRateFrom - taxAtTopRate] as const;
  const zone5 = [highestRate, highestRate * highestRateFrom - (topRate * highestRateFrom - zone4[1])] as const;
  return { basicAllowance, zone2Limit: secondZoneFrom, zone3Limit: topRateFrom, zone4Limit: highestRateFrom, zone2, zone3, zone4, zone5 };
}

/** How fast the rate rises within a zone. A zone without width has no curve. */
function bend(rateBefore: number, rateAfter: number, width: number): number {
  return width > 0 ? ((rateAfter - rateBefore) * STEP) / (2 * width) : 0;
}

function faultsOf(corners: TariffCorners): string[] {
  const { basicAllowance, entryRate, secondZoneFrom, secondZoneRate, topRateFrom, topRate, highestRateFrom, highestRate } = corners;
  const euros = (amount: number) => `${amount.toLocaleString("en")} euros`;
  const parts = [
    ["taxed income", basicAllowance], ["the second zone", secondZoneFrom], ["the top rate", topRateFrom], ["the highest rate", highestRateFrom],
  ] as const;
  const faults = [entryRate, secondZoneRate, topRate, highestRate].filter((rate) => !(rate >= 0 && rate <= 1)).map((rate) => `${rate} is not a share`);
  if (!(basicAllowance >= 0)) faults.push(`taxed income begins at ${euros(basicAllowance)}`);
  parts.slice(1).forEach(([part, from], i) => {
    const [partBefore, fromBefore] = parts[i]!;
    if (!(from >= fromBefore)) faults.push(`${part} begins at ${euros(from)}, below the start of ${partBefore} at ${euros(fromBefore)}`);
  });
  return faults;
}
