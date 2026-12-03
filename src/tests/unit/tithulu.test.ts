// మన తిథులు: ఏ సంవత్సరానికైనా తేదీలు సరిగ్గా వస్తున్నాయా
import { describe, expect, it } from "vitest";
import { calcForDate } from "../../components/PanchangaCard";
import { tithiDates, tithiFromDate, type TithiEntry } from "../../lib/family/tithulu";

const iso = (d: Date | null) =>
  d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "-";

/** ఉగాది = సంవత్సరం పేరు మారే రోజు (PanchangaCard తన సొంత నియమంతో లెక్కిస్తుంది) */
function ugadi(year: number): string {
  let prev = (calcForDate(new Date(year, 1, 20)) as { samvatsara: string }).samvatsara;
  for (let d = new Date(year, 1, 21); d.getMonth() < 4; d.setDate(d.getDate() + 1)) {
    const s = (calcForDate(new Date(d)) as { samvatsara: string }).samvatsara;
    if (s !== prev) return iso(d);
    prev = s;
  }
  return "-";
}

describe("మన తిథులు", () => {
  it("ఉదయ తిథి: చైత్ర శుక్ల పాడ్యమి ప్రతి ఏడాది ఉగాది రోజే (2026–2045)", () => {
    const e: TithiEntry = { id: "u", name: "ఉగాది", kind: "itara", masa: 0, paksha: 0, tithi: 0 };
    const got = tithiDates(e, 2026, 2045, null);
    expect(got).toHaveLength(20);
    for (const x of got) {
      // 2029 లో అధిక చైత్రం: ఉగాది అధిక చైత్రం మొదట్లో (మార్చి 16), మన తిథులు నిజ చైత్రంలో
      if (x.year === 2029) continue;
      expect(iso(x.date)).toBe(ugadi(x.year));
    }
    expect(iso(got[0].date)).toBe("2026-03-19");
  }, 120_000);

  it("2029 అధిక చైత్రం: ఉగాది మార్చి 16, నిజ చైత్ర శుక్ల పాడ్యమి ఏప్రిల్ 14", () => {
    expect(ugadi(2029)).toBe("2029-03-16");
    expect((calcForDate(new Date(2029, 2, 16)) as { masa: string }).masa).toBe("అధిక చైత్ర");
    const e: TithiEntry = { id: "u", name: "x", kind: "janma", masa: 0, paksha: 0, tithi: 0 };
    const [d] = tithiDates(e, 2029, 2029, null);
    expect(iso(d.date)).toBe("2029-04-14");
    expect((calcForDate(d.date!) as { masa: string }).masa).toBe("నిజ చైత్ర");
  }, 60_000);

  it("ప్రతి సంవత్సరానికి ఒకటే (మార్గశిర / పుష్య లాంటివి కూడా)", () => {
    for (const masa of [8, 9]) {
      const e: TithiEntry = { id: "p", name: "x", kind: "janma", masa, paksha: 1, tithi: 4 };
      const got = tithiDates(e, 2026, 2035, null);
      expect(got.length).toBeGreaterThanOrEqual(9);
      expect(got.length).toBeLessThanOrEqual(11);
      for (let i = 1; i < got.length; i++) {
        const gap = (got[i].date!.getTime() - got[i - 1].date!.getTime()) / 864e5;
        expect(gap).toBeGreaterThan(330);
        expect(gap).toBeLessThan(400);
      }
    }
  }, 120_000);

  it("అధిక మాసంలో కాదు, నిజ మాసంలోనే (2026 జ్యేష్ఠం)", () => {
    const e: TithiEntry = { id: "j", name: "x", kind: "janma", masa: 2, paksha: 0, tithi: 4 };
    const [first] = tithiDates(e, 2026, 2026, null);
    const p = calcForDate(first.date!) as { masa: string };
    expect(p.masa.startsWith("అధిక")).toBe(false);
    expect(p.masa).toContain("జ్యేష్ఠ");
    expect(first.date!.getMonth()).toBe(5); // జూన్ (నిజ జ్యేష్ఠం జూన్ 15 – జూలై 14)
  }, 60_000);

  it("పాత తేదీ నుంచి తిథి: 1985, 2040 కూడా (ముందు 2025–2031 బయట మాసం తప్పుగా వచ్చేది)", () => {
    // ఉగాది రోజు సూర్యోదయ తిథి చైత్ర శుక్ల పాడ్యమి కావాలి
    for (const y of [1985, 2040]) {
      const [yy, mm, dd] = ugadi(y).split("-").map(Number);
      const r = tithiFromDate(new Date(yy, mm - 1, dd), null, null, "janma");
      expect({ masa: r.masa, paksha: r.paksha, tithi: r.tithi }).toEqual({ masa: 0, paksha: 0, tithi: 0 });
    }
  }, 60_000);

  it("సూర్యోదయం అమావాస్య, మధ్యాహ్నం పాడ్యమి అయిన రోజు: ముగుస్తున్న మాసం పేరు (2026 మార్చి 19 = ఫాల్గుణ అమావాస్య)", () => {
    const r = tithiFromDate(new Date(2026, 2, 19), null, null, "janma");
    expect({ masa: r.masa, paksha: r.paksha, tithi: r.tithi }).toEqual({ masa: 11, paksha: 1, tithi: 14 });
    const noon = tithiFromDate(new Date(2026, 2, 19), 13, null, "janma");
    expect({ masa: noon.masa, paksha: noon.paksha, tithi: noon.tithi }).toEqual({ masa: 0, paksha: 0, tithi: 0 });
  }, 60_000);

  it("పాత జాబితాల్లో kind లేకపోతే పెద్దల స్మరణ (అపరాహ్ణ నియమం)", () => {
    const old = { id: "o", name: "తాతగారు", masa: 7, paksha: 1, tithi: 7 } as TithiEntry;
    const got = tithiDates(old, 2026, 2027, null);
    expect(got.length).toBeGreaterThanOrEqual(2);
    expect(got.every((x) => x.date)).toBe(true);
  }, 60_000);
});
