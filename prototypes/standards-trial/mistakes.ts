import { add, inPricesOf, exchangeFlow } from "./money.ts"; import { pay, usPay, realPay, monthly, debt, volume, cpi, yearEnd } from "./values.ts";
add(pay, usPay);                                        // 1 euros plus dollars
add(pay, realPay);                                      // 2 current prices plus prices of 2020
add(pay, monthly);                                      // 3 a year plus a month
add(pay, debt);                                         // 4 a yearly amount plus a debt
inPricesOf(inPricesOf(pay, 2020, cpi), 2020, cpi);      // 5 inflation taken out twice
exchangeFlow(pay, yearEnd);                             // 6 year-end rate on a yearly amount
add(volume, volume);                                    // 7 adding up parts that each had their own prices removed
