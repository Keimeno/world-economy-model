// What is left of pay or a pension for one household after tax, contributions and benefits, with every part listed. All amounts are euros a month.
// Which benefits come together: basic support shuts out housing benefit (section 7 WoGG). But whoever covers all needs with housing
// benefit, child supplement and advance on maintenance has to take those (section 12a SGB II, section 6a (1) no. 3 BKGG).
// Not covered, and refused where a household shows it: grown-up children at home, pensioners with children or with a partner of working age,
// pay next to a pension, voluntary and private health insurance. Not covered and not visible: savings, self-employment, unemployment benefit,
// parental benefit, training grants, benefits for school and meals, fees that are waived with basic support, church tax, housing benefit for a
// child that covers its own need while its parents live on basic support.

import { pensionTaxableShare } from "../tax/law.ts";
import { householdTaxes, type Person } from "../tax/household.ts";
import { total } from "../tax/contributions.ts";
import { familyTax } from "../tax/children.ts";
import { basicSupport, standardNeedOfChild, type NeedyAdult, type NeedyHousehold } from "./basic-support.ts";
import { childSupplement, maintenanceAdvance } from "./child-supplement.ts";
import { housingBenefit, type HousingCase, type Tenant } from "./housing-benefit.ts";
import type { HouseholdLaw } from "./law.ts";
import { sum } from "./money.ts";
import { oldAgeSupport } from "./old-age-support.ts";

export type Adult = {
  /** Gross pay. Up to the limit of a Minijob it is free of tax and contributions here, as for people who opted out of pension insurance. */
  readonly pay: number;
  /** For people past the regular pension age: pension of the statutory insurance before tax and contributions, and the year it started. */
  readonly pension?: { readonly amount: number; readonly since: number };
  readonly age?: number;
  /** Never had a child: pays more for care insurance. Without this a household without children counts as childless. */
  readonly childless?: boolean;
  readonly insured33Years?: boolean;
  readonly walkingDisability?: boolean;
};
export type Child = {
  readonly age: number;
  /** What the other parent of a single parent's child pays. Below the advance on maintenance the office tops it up. */
  readonly maintenance?: number;
};
export type Household = {
  /** One adult, or a couple that is taxed together and has all the children together. */
  readonly adults: readonly [Adult] | readonly [Adult, Adult];
  readonly children: readonly Child[];
  /** Rent with side costs, without heating. */
  readonly rent: number;
  readonly heating: number;
  /** Rent level of the town, 1 to 7. */
  readonly rentLevel: number;
  readonly saxony?: boolean;
};

export type Route =
  | "no benefit" | "housing benefit" | "child supplement" | "housing benefit and child supplement" | "basic support" | "basic support in old age";
export type HouseholdIncome = {
  readonly pay: number;
  readonly pensions: number;
  readonly incomeTax: number;
  readonly solidarity: number;
  readonly contributions: number;
  /** Pay and pensions less tax and contributions. */
  readonly net: number;
  readonly childBenefit: number;
  readonly maintenance: number;
  readonly maintenanceAdvance: number;
  readonly route: Route;
  readonly basicSupport: number;
  readonly childBonus: number;
  readonly housingBenefit: number;
  readonly childSupplement: number;
  /** A twelfth of what the tax return gives back because of the allowances for children. */
  readonly childTaxRelief: number;
  /** All money of the household in a month. */
  readonly disposable: number;
  readonly afterHousing: number;
  /** The way not taken: what basic support would pay, what the others would pay together, and what then is missing to cover all needs. */
  readonly compared: { readonly basicSupport: number; readonly otherBenefits: number; readonly missing: number };
};

type Taxed = { readonly incomeTax: number; readonly solidarity: number; readonly childTaxRelief: number; readonly people: readonly TaxedAdult[] };
type TaxedAdult = Adult & { readonly gross: number; readonly insuredPay: boolean; readonly contributions: number; readonly net: number };
type Benefits = Pick<HouseholdIncome, "maintenanceAdvance" | "route" | "basicSupport" | "childBonus" | "housingBenefit" | "childSupplement" | "compared">;

export function householdIncome(law: HouseholdLaw, household: Household): HouseholdIncome {
  const faults = faultsOf(household, law);
  if (faults.length > 0) throw new Error(`impossible or not covered: ${faults.join("; ")}`);
  const taxed = taxesOf(law, household);
  const old = household.adults.some(({ pension }) => pension);
  const benefits = old ? inOldAge(law, household, taxed) : ofWorkingAge(law, household, taxed);
  const pay = sum(household.adults.map((adult) => adult.pay));
  const pensions = sum(household.adults.map(({ pension }) => pension?.amount ?? 0));
  const contributions = sum(taxed.people.map((adult) => adult.contributions));
  const net = pay + pensions - taxed.incomeTax - taxed.solidarity - contributions;
  const childBenefit = household.children.length * law.benefits.childBenefit;
  const maintenance = sum(household.children.map((child) => child.maintenance ?? 0));
  const paid = benefits.maintenanceAdvance + benefits.basicSupport + benefits.childBonus + benefits.housingBenefit + benefits.childSupplement;
  const disposable = net + childBenefit + maintenance + paid + taxed.childTaxRelief;
  const { incomeTax, solidarity, childTaxRelief } = taxed;
  const afterHousing = disposable - household.rent - household.heating;
  return { pay, pensions, incomeTax, solidarity, contributions, net, childBenefit, maintenance, ...benefits, childTaxRelief, disposable, afterHousing };
}

function faultsOf({ adults, children, rent, heating, rentLevel }: Household, { tax, benefits }: HouseholdLaw): string[] {
  const faults: string[] = [];
  const amounts = [rent, heating, ...adults.flatMap(({ pay, pension }) => [pay, pension?.amount ?? 0]), ...children.map(({ maintenance = 0 }) => maintenance)];
  if (amounts.some((amount) => !(amount >= 0 && amount < Infinity))) faults.push("an amount of money below zero or not a number");
  if (![1, 2].includes(adults.length)) faults.push(`${adults.length} adults`);
  if (benefits.rentCeilingEachMore[rentLevel - 1] === undefined) faults.push(`rent level ${rentLevel}`);
  const grownUp = benefits.childNeedAges[2]!;
  if (children.some(({ age }) => !Number.isInteger(age) || age < 0 || age >= grownUp)) faults.push(`a child that is not 0 to ${grownUp - 1} years old`);
  if (adults.some(({ age = grownUp }) => !(age >= grownUp))) faults.push(`an adult under ${grownUp}`);
  if (adults.length === 2 && children.some(({ maintenance = 0 }) => maintenance > 0)) faults.push("maintenance for the child of a couple");
  if (adults.some(({ childless }) => childless) && children.length > 0) faults.push("a childless adult with children");
  const pensioners = adults.filter(({ pension }) => pension);
  if (pensioners.length > 0 && pensioners.length < adults.length) faults.push("a pensioner with a partner of working age");
  if (pensioners.length > 0 && children.length > 0) faults.push("a pensioner with children");
  if (pensioners.some(({ pay }) => pay > tax.minijobLimitMonthly)) faults.push("a pensioner with more pay than a Minijob");
  return faults;
}

/** Tax and contributions of the year, a twelfth of them each month. */
function taxesOf(law: HouseholdLaw, { adults, children, saxony }: Household): Taxed {
  const insuredPay = adults.map(({ pay }) => pay > law.tax.minijobLimitMonthly);
  const people = adults.map((adult, i): Person => ({
    salary: insuredPay[i] ? 12 * adult.pay : 0,
    monthlyPay: adult.pay,
    pension: 12 * (adult.pension?.amount ?? 0),
    pensionTaxableShare: adult.pension ? pensionTaxableShare(adult.pension.since) : 0,
    childless: adult.childless ?? children.length === 0,
    childrenUnder25: children.length,
    ...(adult.age === undefined ? {} : { age: adult.age }),
    ...(saxony === undefined ? {} : { saxony }),
  }));
  const couple = adults.length === 2;
  const insured = sum(people.map(({ salary, pension }) => salary + pension));
  const paid = insured > 0 ? householdTaxes(law.tax, people as unknown as [Person] | [Person, Person]) : undefined;
  const tax = familyTax(law.tax, law.benefits, {
    taxableIncome: paid?.taxableIncome ?? 0,
    children: children.length,
    parents: couple ? "couple" : "one parent, half the allowances",
    singleParent: !couple && children.length > 0,
  });
  const taxed = adults.map((adult, i): TaxedAdult => {
    const contributions = paid ? total(paid.contributions[i]!) / 12 : 0;
    const part = insured > 0 ? (people[i]!.salary + people[i]!.pension) / insured : 0;
    const gross = adult.pay + (adult.pension?.amount ?? 0);
    return { ...adult, gross, insuredPay: insuredPay[i]!, contributions, net: gross - contributions - (part * (tax.incomeTax + tax.solidarity)) / 12 };
  });
  return { incomeTax: tax.incomeTax / 12, solidarity: tax.solidarity / 12, childTaxRelief: tax.reliefBeyondBenefit / 12, people: taxed };
}

function ofWorkingAge(law: HouseholdLaw, household: Household, taxed: Taxed): Benefits {
  const { benefits } = law;
  const { children, rent, heating } = household;
  const housing = rent + heating;
  const single = household.adults.length === 1;
  const advances = children.map(({ age, maintenance = 0 }) => (single ? maintenanceAdvance(benefits, age, maintenance) : 0));
  const adults = taxed.people.map((adult): NeedyAdult => ({ grossPay: adult.pay, netPay: adult.net, otherIncome: 0 })) as unknown as NeedyHousehold["adults"];
  const childrenWith = (paid: readonly number[]) =>
    children.map(({ age, maintenance = 0 }, i) => ({ age, childBenefit: benefits.childBenefit, otherIncome: maintenance + paid[i]! }));
  const supportWith = (paid: readonly number[]) => basicSupport(benefits, { adults, housing, children: childrenWith(paid) });
  const { payment: supplement, ofChildren } = childSupplement(benefits, { adults, housing, children: childrenWith(advances) });
  const homes = housingBenefit(benefits, law.tax, tenants(household, taxed, advances)).payment;
  const needed = supportWith(advances).payment;
  // The supplement is income of the child it is paid for (section 11 (1) sentence 4 SGB II). What this child does not need helps nobody else,
  // apart from the child benefit it sets free.
  const missing = Math.max(0, supportWith(advances.map((advance, i) => advance + ofChildren[i]!)).payment - homes);
  const insured = taxed.people.some(({ insuredPay }) => insuredPay);
  if (missing === 0 && insured) {
    return {
      maintenanceAdvance: sum(advances), route: routeOf(homes, supplement), basicSupport: 0, childBonus: 0, housingBenefit: homes, childSupplement: supplement,
      compared: { basicSupport: needed, otherBenefits: homes + supplement, missing },
    };
  }
  const paidNextToSupport = children.map((child, i) => (keepsAdvance(law, household, child, advances[i]!) ? advances[i]! : 0));
  const support = supportWith(paidNextToSupport);
  if (support.payment === 0) throw new Error("nobody in this household is insured through a job, and voluntary health insurance is not covered");
  return {
    maintenanceAdvance: sum(paidNextToSupport), route: "basic support", basicSupport: support.payment, childBonus: support.childBonus,
    housingBenefit: 0, childSupplement: 0,
    compared: { basicSupport: support.payment, otherBenefits: homes + supplement, missing },
  };
}

function routeOf(housing: number, supplement: number): Route {
  if (housing > 0) return supplement > 0 ? "housing benefit and child supplement" : "housing benefit";
  return supplement > 0 ? "child supplement" : "no benefit";
}

/**
 * From 12 years on a child in a home on basic support gets the advance only if it then needs no support itself, or if the parent earns
 * enough (section 1 (1a) UhVorschG).
 */
function keepsAdvance({ benefits }: HouseholdLaw, { adults, children, rent, heating }: Household, child: Child, advance: number): boolean {
  if (child.age < benefits.maintenanceAges[1]! || adults[0].pay >= benefits.maintenanceLeastPay) return true;
  const need = standardNeedOfChild(benefits, child.age) + (rent + heating) / (adults.length + children.length);
  return benefits.childBenefit + (child.maintenance ?? 0) + advance >= need;
}

/** The household as the housing benefit office sees it. */
function tenants({ adults, children, rent, rentLevel }: Household, taxed: Taxed, advances: readonly number[]): HousingCase {
  const grownUps = taxed.people.map(({ pay, pension, insuredPay, insured33Years = false }): Tenant => ({
    ...(insuredPay ? { pay } : { other: pay }),
    pension: pension?.amount ?? 0,
    paysIncomeTax: taxed.incomeTax > 0 && (insuredPay || pension !== undefined),
    paysHealthInsurance: insuredPay || pension !== undefined,
    paysPensionInsurance: insuredPay,
    insured33Years,
  }));
  const people = [...grownUps, ...children.map(({ maintenance = 0 }, i): Tenant => ({ other: maintenance + advances[i]! }))];
  return { people, singleParent: adults.length === 1 && children.length > 0, rent, rentLevel };
}

function inOldAge(law: HouseholdLaw, household: Household, taxed: Taxed): Benefits {
  const people = taxed.people.map((adult) => ({
    statePension: adult.pension!.amount, grossPay: adult.pay, takenOff: adult.gross - adult.net,
    insured33Years: adult.insured33Years ?? false, walkingDisability: adult.walkingDisability ?? false,
  }));
  const each = oldAgeSupport(law.benefits, people as unknown as Parameters<typeof oldAgeSupport>[1], household.rent + household.heating);
  const support = sum(each.map(({ payment }) => payment));
  const homes = housingBenefit(law.benefits, law.tax, tenants(household, taxed, [])).payment;
  const missing = Math.max(0, support - homes);
  const compared = { basicSupport: support, otherBenefits: homes, missing };
  const none = { maintenanceAdvance: 0, childBonus: 0, childSupplement: 0, compared };
  if (missing > 0) return { ...none, route: "basic support in old age", basicSupport: support, housingBenefit: 0 };
  return { ...none, route: homes > 0 ? "housing benefit" : "no benefit", basicSupport: 0, housingBenefit: homes };
}
