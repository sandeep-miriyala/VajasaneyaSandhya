//! తెలిసిన తేదీలతో పరీక్షలు (హైదరాబాద్, IST).
//! కొత్త పండుగ నియమం / సూత్రం మార్చినప్పుడు ఇవి పాస్ అవ్వాలి: `cargo test`

use vs_panchang::*;

/// IST తేదీ-సమయం → JD
fn ist(y: i32, m: u32, d: u32, h: f64) -> f64 {
    // days from civil (Howard Hinnant), UTC midnight
    let (y2, m2) = if m <= 2 { (y - 1, m + 9) } else { (y, m - 3) };
    let era = y2.div_euclid(400);
    let yoe = y2 - era * 400;
    let doy = (153 * m2 as i32 + 2) / 5 + d as i32 - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    let days = (era * 146_097 + doe - 719_468) as f64;
    julian_day((days * 24.0 + h - 5.5) * 3_600_000.0)
}

#[test]
fn yajnavalkya_jayanti_2026_is_19_november() {
    // కార్తీక శుక్ల దశమి: 19 నవంబర్ మధ్యాహ్నం దశమి (index 9)
    assert_eq!(tithi_no(ist(2026, 11, 19, 12.0)), 9.0);
    // ఉదయం ఇంకా నవమి, కాబట్టి ఉదయ నియమం 20 అని తప్పుగా చెబుతుంది
    assert_eq!(tithi_no(ist(2026, 11, 19, 6.3)), 8.0);
    // 20 మధ్యాహ్నం దశమి కాదు
    assert_ne!(tithi_no(ist(2026, 11, 20, 12.0)), 9.0);
}

#[test]
fn karthika_purnima_2026() {
    // 24 నవంబర్ 2026 ఉదయం పూర్ణిమ (index 14)
    assert_eq!(tithi_no(ist(2026, 11, 24, 6.4)), 14.0);
}

#[test]
fn sunrise_hyderabad_in_range() {
    let noon = ist(2026, 11, 19, 12.0);
    let sr = sun_rise_set(noon, 17.385, 78.486, 5.5, 0);
    let ss = sun_rise_set(noon, 17.385, 78.486, 5.5, 1);
    assert!((6.2..6.5).contains(&sr), "sunrise {sr}");
    assert!((17.6..17.9).contains(&ss), "sunset {ss}");
}

#[test]
fn tithi_change_is_after_start_and_within_two_days() {
    let start = ist(2026, 11, 19, 6.3);
    let end = find_change(start, 0);
    assert!(end > start && end - start < 2.0);
    assert_ne!(tithi_no(end + 1e-6), tithi_no(start));
}

#[test]
fn new_moons_are_about_29_5_days_apart() {
    let n = new_moons(ist(2026, 1, 1, 0.0), ist(2027, 1, 1, 0.0)) as usize;
    assert!((12..=13).contains(&n));
    let p = new_moons_ptr();
    let v: Vec<f64> = (0..n).map(|i| unsafe { *p.add(i) }).collect();
    for w in v.windows(2) {
        let gap = w[1] - w[0];
        assert!((29.2..29.9).contains(&gap), "gap {gap}");
    }
}

#[test]
fn karana_cycle_fixed_points() {
    assert_eq!(karana_of(0.5), 10.0); // కింస్తుఘ్న
    assert_eq!(karana_of(57.0 * 6.0 + 1.0), 7.0); // శకుని
    assert_eq!(karana_of(59.0 * 6.0 + 1.0), 9.0); // నాగ
}
