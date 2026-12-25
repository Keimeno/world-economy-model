// How fast could the engine run? Two workloads with made-up data of realistic size. Standard library only.
//   rustc -O -C target-cpu=native speed.rs -o /tmp/speed && /tmp/speed
// 1. network: 80 countries x 50 industries = 4,000 nodes, every node buys from every other (as in the OECD tables).
//    One scenario = a shock passed through the network in 30 rounds.
// 2. people: each person has a job, pay, savings; each month: job loss or hiring, income tax in 5 brackets, saving.
use std::{hint::black_box, thread, time::Instant};
fn rng(s: &mut u64) -> u32 { *s ^= *s << 13; *s ^= *s >> 7; *s ^= *s << 17; (*s >> 32) as u32 }
fn dot(a: &[f32], b: &[f32]) -> f32 {
    let mut acc = [0f32; 16];
    let (ca, cb) = (a.chunks_exact(16), b.chunks_exact(16));
    for (x, y) in ca.zip(cb) { for i in 0..16 { acc[i] += x[i] * y[i]; } }
    acc.iter().sum()
}
fn scenario(a: &[f32], n: usize, shock: &[f32], rounds: usize) -> f32 {
    let mut x = shock.to_vec(); let mut y = vec![0f32; n];
    for _ in 0..rounds { for i in 0..n { y[i] = shock[i] + dot(&a[i * n..(i + 1) * n], &x); } std::mem::swap(&mut x, &mut y); }
    x.iter().sum()
}
#[derive(Clone, Copy)] struct Person { pay: f32, savings: f32, seed: u64, job: bool }
fn tax(y: f32) -> f32 { // yearly income, 5 brackets
    const B: [(f32, f32); 5] = [(12_000., 0.14), (17_000., 0.24), (30_000., 0.30), (66_000., 0.42), (277_000., 0.45)];
    let mut t = 0.; for i in 0..5 { let hi = if i < 4 { B[i + 1].0 } else { f32::MAX }; if y > B[i].0 { t += (y.min(hi) - B[i].0) * B[i].1; } } t
}
fn months(p: &mut [Person], m: usize) -> f64 {
    let mut total = 0f64;
    for x in p.iter_mut() { for _ in 0..m {
        let r = rng(&mut x.seed) as f32 / u32::MAX as f32;
        x.job = if x.job { r > 0.01 } else { r < 0.15 };
        let gross = if x.job { x.pay } else { x.pay * 0.6 };
        let net = gross - if x.job { tax(gross * 12.) / 12. } else { 0. };
        let spend = net * 0.88 + x.savings * 0.002; x.savings += net - spend; total += spend as f64;
    } } total
}
fn main() {
    let cores = thread::available_parallelism().unwrap().get();
    let n = 4000usize; let mut s = 88172645463325252u64;
    let a: Vec<f32> = (0..n * n).map(|_| (rng(&mut s) as f32 / u32::MAX as f32) * 1.1 / n as f32).collect();
    let shock: Vec<f32> = (0..n).map(|_| rng(&mut s) as f32 / u32::MAX as f32).collect();
    let t = Instant::now(); for _ in 0..5 { black_box(scenario(&a, n, &shock, 30)); }
    let one = t.elapsed().as_secs_f64() / 5.;
    println!("network, 1 core: {:.1} ms per scenario", one * 1e3);
    let k = 300usize; let t = Instant::now();
    thread::scope(|sc| for w in 0..cores { let (a, shock) = (&a, &shock); sc.spawn(move || for _ in (w..k).step_by(cores) { black_box(scenario(a, n, shock, 30)); }); });
    let per = t.elapsed().as_secs_f64() / k as f64;
    println!("network, {cores} cores: {:.2} ms per scenario, 10,000 scenarios x 10 years in {:.0} s", per * 1e3, per * 1e5);
    // A smaller world: 40 regions x 20 industries
    let m = 800usize; let b: Vec<f32> = (0..m * m).map(|_| (rng(&mut s) as f32 / u32::MAX as f32) * 1.1 / m as f32).collect(); let sh = &shock[..m];
    let t = Instant::now(); let k = 6000usize;
    thread::scope(|sc| for w in 0..cores { let b = &b; sc.spawn(move || for _ in (w..k).step_by(cores) { black_box(scenario(b, m, sh, 30)); }); });
    let per = t.elapsed().as_secs_f64() / k as f64;
    println!("small network (800 nodes), {cores} cores: {:.3} ms per scenario, 10,000 scenarios x 10 years in {:.1} s", per * 1e3, per * 1e5);
    let make = |count: usize| -> Vec<Person> { let mut s = 88172645463325252u64; (0..count).map(|_| { let r = rng(&mut s) as f32 / u32::MAX as f32; Person { pay: 1200. + 6000. * r * r, savings: 5000. * r, seed: ((rng(&mut s) as u64) << 32) | rng(&mut s) as u64 | 1, job: true } }).collect() };
    let mut p = make(1_000_000); let t = Instant::now(); black_box(months(&mut p, 120));
    let e = t.elapsed().as_secs_f64(); println!("people, 1 core: 1 million x 10 years of months in {:.2} s = {:.0} million person-months/s", e, 120. / e);
    let mut p = make(84_000_000); let t = Instant::now(); let c = p.len().div_ceil(cores);
    thread::scope(|sc| for q in p.chunks_mut(c) { sc.spawn(move || black_box(months(q, 120))); });
    let e = t.elapsed().as_secs_f64(); println!("people, {cores} cores: 84 million (all of Germany) x 10 years of months in {:.1} s = {:.0} million person-months/s", e, 84. * 120. / e);
}
