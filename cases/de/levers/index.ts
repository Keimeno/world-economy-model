// All levers of the German calculator, under their names in timeline/levers*.csv. A lever that is not in this list is refused.
import { basicAllowance } from "./basic_allowance.ts";
import { basicIncomeSupportSingle } from "./basic_income_support_single.ts";
import { basicSupportChild14To17 } from "./basic_support_child_14_to_17.ts";
import { basicSupportChild6To13 } from "./basic_support_child_6_to_13.ts";
import { basicSupportChildUnder6 } from "./basic_support_child_under_6.ts";
import { basicSupportFloorSingle } from "./basic_support_floor_single.ts";
import { basicSupportPartner } from "./basic_support_partner.ts";
import { basicSupportPayKept } from "./basic_support_pay_kept.ts";
import { childBenefitEachChild } from "./child_benefit_each_child.ts";
import { childTaxAllowance } from "./child_tax_allowance.ts";
import { earlyFullPensionAge } from "./early_full_pension_age.ts";
import { earlyFullPensionYearsBeforeRegular } from "./early_full_pension_years_before_regular.ts";
import { earlyPensionDeductionMonth } from "./early_pension_deduction_month.ts";
import { earlyPensionYearsBeforeRegular } from "./early_pension_years_before_regular.ts";
import { extraRate } from "./extra_rate.ts";
import { extraRateFrom } from "./extra_rate_from.ts";
import { highestRate } from "./highest_rate.ts";
import { highestRateFrom } from "./highest_rate_from.ts";
import { housingBenefitExists } from "./housing_benefit_exists.ts";
import { lowestIncomeTaxRate } from "./lowest_income_tax_rate.ts";
import { netMigration } from "./net_migration.ts";
import { paymentPerPerson } from "./payment_per_person.ts";
import { pensionContributionRateCap } from "./pension_contribution_rate_cap.ts";
import { pensionCoversCivilServants } from "./pension_covers_civil_servants.ts";
import { pensionCoversSelfEmployed } from "./pension_covers_self_employed.ts";
import { pensionCoversSelfEmployedSince } from "./pension_covers_self_employed_since.ts";
import { pensionFederalExtra } from "./pension_federal_extra.ts";
import { pensionFloorFederalRefund } from "./pension_floor_federal_refund.ts";
import { pensionLevelFloor } from "./pension_level_floor.ts";
import { pensionSustainabilityWeight } from "./pension_sustainability_weight.ts";
import { pensionsFollowPrices } from "./pensions_follow_prices.ts";
import { rehabBudgetFollowsAgeing } from "./rehab_budget_follows_ageing.ts";
import { retirementAge } from "./retirement_age.ts";
import { retirementAgeFollowsLife } from "./retirement_age_follows_life.ts";
import { secondZoneFrom } from "./second_zone_from.ts";
import { secondZoneRate } from "./second_zone_rate.ts";
import { shareAtWork60To66 } from "./share_at_work_60_to_66.ts";
import { singleParentTaxRelief } from "./single_parent_tax_relief.ts";
import { solidarityFreeTax } from "./solidarity_free_tax.ts";
import { solidarityRate } from "./solidarity_rate.ts";
import { taxSplitWeightChild } from "./tax_split_weight_child.ts";
import { topRate } from "./top_rate.ts";
import { topRateFrom } from "./top_rate_from.ts";
import { workExpenses } from "./work_expenses.ts";
import type { PensionLever } from "./steps.ts";

export const LEVERS: ReadonlyMap<string, PensionLever> = new Map(Object.entries({
  retirement_age: retirementAge,
  retirement_age_follows_life: retirementAgeFollowsLife,
  early_full_pension_age: earlyFullPensionAge,
  early_full_pension_years_before_regular: earlyFullPensionYearsBeforeRegular,
  early_pension_years_before_regular: earlyPensionYearsBeforeRegular,
  early_pension_deduction_month: earlyPensionDeductionMonth,
  pension_level_floor: pensionLevelFloor,
  pension_floor_federal_refund: pensionFloorFederalRefund,
  pension_contribution_rate_cap: pensionContributionRateCap,
  pension_sustainability_weight: pensionSustainabilityWeight,
  net_migration: netMigration,
  share_at_work_60_to_66: shareAtWork60To66,
  pension_federal_extra: pensionFederalExtra,
  pension_covers_civil_servants: pensionCoversCivilServants,
  pension_covers_self_employed: pensionCoversSelfEmployed,
  pension_covers_self_employed_since: pensionCoversSelfEmployedSince,
  pensions_follow_prices: pensionsFollowPrices,
  rehab_budget_follows_ageing: rehabBudgetFollowsAgeing,
  basic_allowance: basicAllowance,
  lowest_income_tax_rate: lowestIncomeTaxRate,
  second_zone_from: secondZoneFrom,
  second_zone_rate: secondZoneRate,
  top_rate_from: topRateFrom,
  top_rate: topRate,
  extra_rate_from: extraRateFrom,
  extra_rate: extraRate,
  highest_rate_from: highestRateFrom,
  highest_rate: highestRate,
  solidarity_rate: solidarityRate,
  solidarity_free_tax: solidarityFreeTax,
  work_expenses: workExpenses,
  payment_per_person: paymentPerPerson,
  basic_income_support_single: basicIncomeSupportSingle,
  basic_support_child_14_to_17: basicSupportChild14To17,
  basic_support_child_6_to_13: basicSupportChild6To13,
  basic_support_child_under_6: basicSupportChildUnder6,
  basic_support_floor_single: basicSupportFloorSingle,
  basic_support_partner: basicSupportPartner,
  basic_support_pay_kept: basicSupportPayKept,
  child_benefit_each_child: childBenefitEachChild,
  child_tax_allowance: childTaxAllowance,
  housing_benefit_exists: housingBenefitExists,
  single_parent_tax_relief: singleParentTaxRelief,
  tax_split_weight_child: taxSplitWeightChild,
}));
