import { addObvious } from "./money.ts"; import { pay, usPay, realPay, monthly, debt } from "./values.ts";
addObvious(pay, usPay);
addObvious(pay, realPay);
addObvious(pay, monthly);
addObvious(pay, debt);
