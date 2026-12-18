/* తెలుగు సమయం: "4:30 సాయంత్రం" మాదిరిగా — AM/PM కాకుండా.
   గమనిక: `date.toLocaleTimeString("te-IN", { hour12: true })` లాంటివి చాలా బ్రౌజర్లలో
   ఇంకా ఆంగ్ల "AM"/"PM" అనే చూపిస్తాయి (te-IN CLDR dayPeriod డేటా అసంపూర్తిగా ఉండటం వల్ల),
   ఇది మిగతా తెలుగు UI తో కలవదు. ఈ ఫైల్ దానికి బదులుగా వాడాలి. */

const HOUR_PERIODS: readonly { upTo: number; label: string }[] = [
  { upTo: 5, label: "అర్ధరాత్రి" },
  { upTo: 12, label: "ఉదయం" },
  { upTo: 16, label: "మధ్యాహ్నం" },
  { upTo: 19, label: "సాయంత్రం" },
  { upTo: 24, label: "రాత్రి" },
];

/** గంట (0–23) → తెలుగు పగటి-భాగం పేరు (ఉదయం/మధ్యాహ్నం/సాయంత్రం/రాత్రి/అర్ధరాత్రి) */
export function teluguDayPeriod(hour24: number): string {
  const found = HOUR_PERIODS.find((p) => hour24 < p.upTo);
  return found ? found.label : "రాత్రి";
}

/** "4:30 సాయంత్రం" మాదిరి తెలుగు సమయం (12-గంటల గడియారం, te-IN అంకెలతో) */
export function formatTeluguTime(date: Date): string {
  const h24 = date.getHours();
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const minute = String(date.getMinutes()).padStart(2, "0");
  // గంట:నిమిషం అంకెలు te-IN లోనే (తెలుగు అంకెలు కాదు, భాష మాత్రమే) — ఇప్పటి వాడుకతో సరిపోల్చడానికి
  const hm = `${h12}:${minute}`;
  return `${hm} ${teluguDayPeriod(h24)}`;
}
