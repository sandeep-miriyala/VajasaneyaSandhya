//! వాజసనేయీ సంధ్యావందనం పంచాంగ engine.
//!
//! ఇది `src/components/PanchangaCard.tsx` లోని ఖగోళ లెక్కలకు Rust రూపం:
//! సూర్య, చంద్ర స్థానాలు (Meeus), లాహిరి అయనాంశ, తిథి / నక్షత్రం / యోగం / కరణం,
//! మార్పు సమయాలు, సూర్యోదయ-అస్తమయాలు, అమావాస్యల జాబితా.
//! ఒకే సూత్రాలు, కాబట్టి ఫలితాలు TypeScript engine తో సమానం (tests/ చూడండి).
//!
//! WebAssembly కోసం `no_std` + `libm`; బయటి runtime ఏదీ అవసరం లేదు.
//! JS నుంచి అన్నీ సాధారణ f64 సంఖ్యలుగా పిలుస్తారు.

#![cfg_attr(target_arch = "wasm32", no_std)]

use libm::{acos, asin, atan2, cos, floor, sin};

const PI: f64 = core::f64::consts::PI;

#[inline]
fn to_rad(d: f64) -> f64 {
    d * PI / 180.0
}

#[inline]
fn mod360(x: f64) -> f64 {
    ((x % 360.0) + 360.0) % 360.0
}

/// Julian Day from a UTC instant in milliseconds since 1970 (JS `Date.getTime()`).
#[no_mangle]
pub extern "C" fn julian_day(ms: f64) -> f64 {
    ms / 86_400_000.0 + 2_440_587.5
}

/// JD → milliseconds since 1970 (for `new Date(ms)` in JS).
#[no_mangle]
pub extern "C" fn jd_to_ms(jd: f64) -> f64 {
    (jd - 2_440_587.5) * 86_400_000.0
}

/// సూర్యుని సాయన రేఖాంశం (డిగ్రీలు).
#[no_mangle]
pub extern "C" fn sun_lon(jd: f64) -> f64 {
    let t = (jd - 2_451_545.0) / 36_525.0;
    let l0 = mod360(280.46646 + 36_000.76983 * t);
    let m = mod360(357.52911 + 35_999.05029 * t);
    let mr = to_rad(m);
    mod360(
        l0 + (1.914602 - 0.004817 * t) * sin(mr) + 0.019993 * sin(2.0 * mr) + 0.000289 * sin(3.0 * mr),
    )
}

/// Meeus, Astronomical Algorithms ch. 47: (D, M, M′, F, ΣL coefficient)
const MOON_TERMS: [(f64, f64, f64, f64, f64); 50] = [
    (0., 0., 1., 0., 6288774.), (2., 0., -1., 0., 1274027.), (2., 0., 0., 0., 658314.), (0., 0., 2., 0., 213618.),
    (0., 1., 0., 0., -185116.), (0., 0., 0., 2., -114332.), (2., 0., -2., 0., 58793.), (2., -1., -1., 0., 57066.),
    (2., 0., 1., 0., 53322.), (2., -1., 0., 0., 45758.), (0., 1., -1., 0., -40923.), (1., 0., 0., 0., -34720.),
    (0., 1., 1., 0., -30383.), (2., 0., 0., -2., 15327.), (0., 0., 1., 2., -12528.), (0., 0., 1., -2., 10980.),
    (4., 0., -1., 0., 10675.), (0., 0., 3., 0., 10034.), (4., 0., -2., 0., 8548.), (2., 1., -1., 0., -7888.),
    (2., 1., 0., 0., -6766.), (1., 0., -1., 0., -5163.), (1., 1., 0., 0., 4987.), (2., -1., 1., 0., 4036.),
    (2., 0., 2., 0., 3994.), (4., 0., 0., 0., 3861.), (2., 0., -3., 0., 3665.), (0., 1., -2., 0., -2689.),
    (2., 0., -1., 2., -2602.), (2., -1., -2., 0., 2390.), (1., 0., 1., 0., -2348.), (2., -2., 0., 0., 2236.),
    (0., 1., 2., 0., -2120.), (0., 2., 0., 0., -2069.), (2., -2., -1., 0., 2048.), (2., 0., 1., -2., -1773.),
    (2., 0., 0., 2., -1595.), (4., -1., -1., 0., 1215.), (0., 0., 2., 2., -1110.), (3., 0., -1., 0., -892.),
    (2., 1., 1., 0., -810.), (4., -1., -2., 0., 759.), (0., 2., -1., 0., -713.), (2., 2., -1., 0., -700.),
    (2., 1., -2., 0., 691.), (2., -1., 0., -2., -596.), (4., 0., 1., 0., 549.), (0., 0., 4., 0., 537.),
    (4., -1., 0., 0., 520.), (1., 0., -2., 0., -487.),
];

/// చంద్రుని సాయన రేఖాంశం (డిగ్రీలు).
#[no_mangle]
pub extern "C" fn moon_lon(jd: f64) -> f64 {
    let t = (jd - 2_451_545.0) / 36_525.0;
    let (t2, t3, t4) = (t * t, t * t * t, t * t * t * t);
    let lp = mod360(218.3164477 + 481_267.88123421 * t - 0.0015786 * t2 + t3 / 538_841.0 - t4 / 65_194_000.0);
    let d = mod360(297.8501921 + 445_267.1114034 * t - 0.0018819 * t2 + t3 / 545_868.0 - t4 / 113_065_000.0);
    let m = mod360(357.5291092 + 35_999.0502909 * t - 0.0001536 * t2 + t3 / 24_490_000.0);
    let mp = mod360(134.9633964 + 477_198.8675055 * t + 0.0087414 * t2 + t3 / 69_699.0 - t4 / 14_712_000.0);
    let f = mod360(93.2720950 + 483_202.0175233 * t - 0.0036539 * t2 - t3 / 3_526_000.0 + t4 / 863_310_000.0);
    let a1 = mod360(119.75 + 131.849 * t);
    let a2 = mod360(53.09 + 479_264.290 * t);
    let e = 1.0 - 0.002516 * t - 0.0000074 * t2;
    let e2 = e * e;
    let mut sl = 0.0;
    for &(dd, dm, dmp, df, c) in MOON_TERMS.iter() {
        let mut cc = c;
        if dm == 1.0 || dm == -1.0 {
            cc *= e;
        } else if dm == 2.0 || dm == -2.0 {
            cc *= e2;
        }
        sl += cc * sin(to_rad(dd * d + dm * m + dmp * mp + df * f));
    }
    sl += 3958.0 * sin(to_rad(a1)) + 1962.0 * sin(to_rad(lp - f)) + 318.0 * sin(to_rad(a2));
    mod360(lp + sl / 1_000_000.0)
}

/// లాహిరి అయనాంశ (డిగ్రీలు).
#[no_mangle]
pub extern "C" fn ayanamsa(jd: f64) -> f64 {
    let t = (jd - 2_451_545.0) / 36_525.0;
    23.85306 + 1.39722 * t + 0.00018 * t * t
}

#[inline]
fn sid(jd: f64) -> (f64, f64) {
    let ay = ayanamsa(jd);
    (mod360(sun_lon(jd) - ay), mod360(moon_lon(jd) - ay))
}

/// తిథి సంఖ్య 0..29 (0 = శుక్ల పాడ్యమి, 14 = పూర్ణిమ, 29 = అమావాస్య).
#[no_mangle]
pub extern "C" fn tithi_no(jd: f64) -> f64 {
    let (s, m) = sid(jd);
    floor(mod360(m - s) / 12.0)
}

/// నక్షత్రం 0..26.
#[no_mangle]
pub extern "C" fn nak_no(jd: f64) -> f64 {
    floor(sid(jd).1 / (360.0 / 27.0))
}

/// యోగం 0..26.
#[no_mangle]
pub extern "C" fn yoga_no(jd: f64) -> f64 {
    let (s, m) = sid(jd);
    floor(mod360(s + m) / (360.0 / 27.0))
}

/// సూర్య రాశి 0..11 (నిరయన).
#[no_mangle]
pub extern "C" fn rashi_at(jd: f64) -> f64 {
    floor(mod360(sun_lon(jd) - ayanamsa(jd)) / 30.0) % 12.0
}

/// కరణం (60 కరణాల చక్రం: 4 స్థిర + 7 చర × 8).
#[no_mangle]
pub extern "C" fn karana_of(diff: f64) -> f64 {
    let k = (floor(diff / 6.0) as i64).rem_euclid(60);
    match k {
        0 => 10.0,
        57 => 7.0,
        58 => 8.0,
        59 => 9.0,
        _ => ((k - 1) % 7) as f64,
    }
}

fn value_of(kind: u32, jd: f64) -> f64 {
    match kind {
        0 => tithi_no(jd),
        1 => nak_no(jd),
        2 => yoga_no(jd),
        _ => rashi_at(jd),
    }
}

/// `start_jd` తర్వాత తిథి (kind=0) / నక్షత్రం (1) / యోగం (2) / రాశి (3) మారే క్షణం (JD).
/// 30 నిమిషాల అడుగులు (60 గంటల వరకు), తర్వాత 30 సార్లు bisection — TS `findChange` లాగానే.
#[no_mangle]
pub extern "C" fn find_change(start_jd: f64, kind: u32) -> f64 {
    let v0 = value_of(kind, start_jd);
    let mut lo = start_jd;
    let mut hi = start_jd;
    for _ in 0..120 {
        hi = lo + 1.0 / 48.0;
        if value_of(kind, hi) != v0 {
            break;
        }
        lo = hi;
    }
    for _ in 0..30 {
        let mid = (lo + hi) / 2.0;
        if value_of(kind, mid) == v0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    hi
}

/// సూర్యోదయం / అస్తమయం, ఆ రోజు స్థానిక గంటలలో (ఉదా: 6.25 = ఉదయం 6:15).
/// `noon_jd` = ఆ రోజు స్థానిక మధ్యాహ్నం 12 గంటల JD, `tz` = UTC నుంచి గంటలు (IST = 5.5).
/// `which` = 0 అయితే ఉదయం, 1 అయితే అస్తమయం.
#[no_mangle]
pub extern "C" fn sun_rise_set(noon_jd: f64, lat: f64, lon: f64, tz: f64, which: u32) -> f64 {
    let n = noon_jd - 2_451_545.0;
    let l = mod360(280.46 + 0.985_647_4 * n);
    let g = mod360(357.528 + 0.985_600_3 * n);
    let lam = mod360(l + 1.915 * sin(to_rad(g)) + 0.020 * sin(to_rad(2.0 * g)));
    let eps = 23.439 - 0.000_000_4 * n;
    let ra = atan2(cos(to_rad(eps)) * sin(to_rad(lam)), cos(to_rad(lam))) * 180.0 / PI;
    let dec = asin(sin(to_rad(eps)) * sin(to_rad(lam))) * 180.0 / PI;
    let eot = (((l - ra + 540.0) % 360.0) - 180.0) * 4.0;
    let ha = acos(
        (sin(to_rad(-0.833)) - sin(to_rad(lat)) * sin(to_rad(dec))) / (cos(to_rad(lat)) * cos(to_rad(dec))),
    ) * 180.0 / PI;
    let noon2 = 12.0 - eot / 60.0 - (lon - tz * 15.0) / 15.0;
    if which == 0 {
        noon2 - ha / 15.0
    } else {
        noon2 + ha / 15.0
    }
}

/// ఒక క్షణంలో పంచాంగ అంకెలు. ఫలితం `out` buffer లో:
/// [సూర్యుడు(నిరయన), చంద్రుడు(నిరయన), diff, తిథి, నక్షత్రం, యోగం, కరణం, తర్వాతి కరణం]
#[no_mangle]
pub extern "C" fn panchang_at(jd: f64) -> *const f64 {
    let (s, m) = sid(jd);
    let diff = mod360(m - s);
    unsafe {
        let out = &mut *core::ptr::addr_of_mut!(OUT);
        out[0] = s;
        out[1] = m;
        out[2] = diff;
        out[3] = floor(diff / 12.0) % 30.0;
        out[4] = floor(m / (360.0 / 27.0)) % 27.0;
        out[5] = floor(mod360(s + m) / (360.0 / 27.0)) % 27.0;
        out[6] = karana_of(diff);
        out[7] = karana_of(diff + 6.0);
        out.as_ptr()
    }
}

static mut OUT: [f64; 8] = [0.0; 8];

const NM_MAX: usize = 512;
static mut NEW_MOONS: [f64; NM_MAX] = [0.0; NM_MAX];

/// `start_jd`..`end_jd` మధ్య అమావాస్య క్షణాలు (రోజు అడుగులు + 50 సార్లు bisection).
/// దొరికిన సంఖ్యను తిరిగి ఇస్తుంది; విలువలు `new_moons_ptr()` దగ్గర.
#[no_mangle]
pub extern "C" fn new_moons(start_jd: f64, end_jd: f64) -> u32 {
    let elong = |jd: f64| mod360(moon_lon(jd) - sun_lon(jd));
    let mut count = 0usize;
    let mut prev = elong(start_jd);
    let mut jd = start_jd + 1.0;
    while jd < end_jd && count < NM_MAX {
        let diff = elong(jd);
        if prev > 300.0 && diff < 60.0 {
            let (mut lo, mut hi) = (jd - 1.0, jd);
            for _ in 0..50 {
                let mid = (lo + hi) / 2.0;
                if elong(mid) > 180.0 {
                    lo = mid;
                } else {
                    hi = mid;
                }
            }
            unsafe {
                (*core::ptr::addr_of_mut!(NEW_MOONS))[count] = (lo + hi) / 2.0;
            }
            count += 1;
        }
        prev = diff;
        jd += 1.0;
    }
    count as u32
}

#[no_mangle]
pub extern "C" fn new_moons_ptr() -> *const f64 {
    unsafe { (*core::ptr::addr_of!(NEW_MOONS)).as_ptr() }
}

/// Engine version (JS checks this before using the WASM build).
#[no_mangle]
pub extern "C" fn engine_version() -> u32 {
    1
}

#[cfg(all(not(test), target_arch = "wasm32"))]
#[panic_handler]
fn panic(_: &core::panic::PanicInfo) -> ! {
    core::arch::wasm32::unreachable()
}
