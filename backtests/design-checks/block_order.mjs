// What happens when blocks take turns changing shared data within one year?      node block_order.mjs
// three blocks that depend on each other in the same year: jobs <- income, tax <- jobs, income <- jobs and tax. A tax cut from 40% to 35%.
const blocks = { jobs: (r) => ({ jobs: 100 * (1 + 0.5 * (r.income / 60 - 1)) }), tax: (r) => ({ tax: r.rate * r.jobs }), income: (r) => ({ income: r.jobs - r.tax }) };
const orders = [["jobs", "tax", "income"], ["tax", "income", "jobs"], ["income", "jobs", "tax"], ["jobs", "income", "tax"]], start = { income: 60, jobs: 100, tax: 40, rate: 0.35 };
const say = (n, s) => console.log(`  ${n.padEnd(24)} jobs ${s.jobs.toFixed(2)}  tax ${s.tax.toFixed(2)}  income ${s.income.toFixed(2)}  books off by ${Math.abs(s.jobs - s.tax - s.income).toFixed(2)}`);
console.log("one after the other on shared data, year 1"); for (const o of orders) { let s = { ...start }; for (const b of o) s = { ...s, ...blocks[b](s) }; say(o.join(", "), s); }
console.log("each block reads last year, year 1"); for (const o of orders.slice(0, 2)) { let n = { ...start }; for (const b of o) n = { ...n, ...blocks[b](start) }; say(o.join(", "), n); }
console.log("repeated until nothing moves, year 1"); for (const o of orders) { let s = { ...start }, k = 0, d = 1; while (d > 1e-10 && k < 200) { const old = s; for (const b of o) s = { ...s, ...blocks[b](s) }; d = Math.abs(s.jobs - old.jobs) + Math.abs(s.tax - old.tax) + Math.abs(s.income - old.income); k++; } say(`${o.join(", ")} (${k})`, s); }
