// rustc -O -C target-cpu=native trade_solver.rs -o /tmp/trade && /tmp/trade      Made-up data of realistic size.
// world trade with prices, demand and wages that adjust until all fit (f64), 80 countries x 50 industries, against the simple version of speed.rs
use std::{hint::black_box, time::Instant};
fn rng(s: &mut u64) -> f64 { *s ^= *s << 13; *s ^= *s >> 7; *s ^= *s << 17; (*s >> 11) as f64 / (1u64 << 53) as f64 }
fn dot(a: &[f64], b: &[f64]) -> f64 { let mut t = [0f64; 8]; for (x, y) in a.chunks_exact(8).zip(b.chunks_exact(8)) { for i in 0..8 { t[i] += x[i] * y[i]; } } t.iter().sum() }
fn dot32(a: &[f32], b: &[f32]) -> f32 { let mut t = [0f32; 16]; for (x, y) in a.chunks_exact(16).zip(b.chunks_exact(16)) { for i in 0..16 { t[i] += x[i] * y[i]; } } t.iter().sum() }
fn main() {
    let (c, k) = (80usize, 50usize); let n = c * k; let mut s = 88172645463325252u64;
    let mut a: Vec<f64> = (0..n * n).map(|_| { let r = rng(&mut s); r * r * r }).collect(); for i in 0..n { let t: f64 = a[i * n..(i + 1) * n].iter().sum(); for j in 0..n { a[i * n + j] *= 0.5 / t; } }
    let sig: Vec<f64> = (0..k).map(|i| 0.2 + 1.3 * i as f64 / k as f64 + 0.003).collect(); let mut beta: Vec<f64> = (0..n).map(|_| rng(&mut s)).collect(); let t: f64 = beta.iter().sum(); beta.iter_mut().for_each(|x| *x /= t);
    let solve = |z: &[f64], p: &mut Vec<f64>, y: &mut Vec<f64>, w: &mut Vec<f64>, l: &[f64]| -> usize { let mut pw = vec![0f64; k * n]; let mut den = vec![0f64; n];
        for round in 1..=2000 { let mut d = 0f64;
            for q in 0..k { let e = 1. - sig[q]; for j in 0..n { pw[q * n + j] = p[j].powf(e); } }
            for i in 0..n { let q = i % k; let e = 1. - sig[q]; den[i] = dot(&a[i * n..(i + 1) * n], &pw[q * n..(q + 1) * n]) + 0.5 * w[i / k].powf(e); let v = den[i].powf(1. / e) / z[i]; d = d.max((v / p[i] - 1.).abs()); p[i] = v; }
            let inc: f64 = w.iter().zip(l).map(|(a, b)| a * b).sum(); let mut x: Vec<f64> = beta.iter().map(|b| b * inc).collect();
            for i in 0..n { let q = i % k; let f = y[i] / den[i]; let (r, u) = (&a[i * n..(i + 1) * n], &pw[q * n..(q + 1) * n]); for j in 0..n { x[j] += f * r[j] * u[j]; } }
            for j in 0..n { d = d.max((x[j] / y[j] - 1.).abs()); } *y = x;
            for h in 0..c { let mut dem = 0f64; for i in h * k..(h + 1) * k { dem += y[i] / den[i] * 0.5 * w[h].powf(1. - sig[i % k]); } let v = w[h] * (dem / (w[h] * l[h])).powf(0.5); d = d.max((v / w[h] - 1.).abs()); w[h] = v; }
            let m = w.iter().sum::<f64>() / c as f64; w.iter_mut().for_each(|v| *v /= m); if d < 1e-7 { return round; } } 2000 };
    let one = vec![1f64; n]; let mut l = vec![0f64; c]; let (mut p, mut y, mut w) = (one.clone(), beta.iter().map(|b| b * 2.).collect::<Vec<_>>(), vec![1f64; c]);
    for _ in 0..80 { let mut x = beta.clone(); for i in 0..n { let r = &a[i * n..(i + 1) * n]; for j in 0..n { x[j] += y[i] * r[j]; } } y = x; } for h in 0..c { l[h] = y[h * k..(h + 1) * k].iter().map(|v| v * 0.5).sum(); }
    let base = solve(&one, &mut p, &mut y, &mut w, &l); let (p0, y0, w0) = (p.clone(), y.clone(), w.clone());
    let mut time = 0f64; let mut rounds = 0; let m = 6; for _ in 0..m { let z: Vec<f64> = (0..n).map(|_| 0.95 + 0.1 * rng(&mut s)).collect(); let (mut p, mut y, mut w) = (p0.clone(), y0.clone(), w0.clone()); let t = Instant::now(); rounds += solve(&z, &mut p, &mut y, &mut w, &l); time += t.elapsed().as_secs_f64(); black_box(&w); }
    let a32: Vec<f32> = a.iter().map(|x| *x as f32).collect(); let sh: Vec<f32> = beta.iter().map(|x| *x as f32).collect(); let t = Instant::now(); for _ in 0..5 { let mut x = sh.clone(); for _ in 0..30 { x = (0..n).map(|i| sh[i] + dot32(&a32[i * n..(i + 1) * n], &x)).collect(); } black_box(&x); } let simple = t.elapsed().as_secs_f64() / 5.;
    println!("base settles in {base} rounds | simple version {:.0} ms | full version {:.0} ms in {} rounds on average | {:.0} times slower | 100,000 solutions on 15 cores at best {:.0} min instead of {:.0} min", simple * 1e3, time / m as f64 * 1e3, rounds / m, time / m as f64 / simple, time / m as f64 * 1e5 / 15. / 60., simple * 1e5 / 15. / 60.);
}
