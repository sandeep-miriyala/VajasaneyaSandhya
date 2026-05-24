import { describe, expect, it } from "vitest";
import {
  fmtHHMM,
  isCurrentlyInSlot,
  getSandhyaWindow,
  getSpecialDay,
  isUgadiToday,
} from "../../lib/agents/usePanchangaAgent";

describe("Panchanga agent helper utilities", () => {
  it("formats hours and minutes correctly", () => {
    expect(fmtHHMM(6.5)).toBe("06:30");
    expect(fmtHHMM(18.25)).toBe("18:15");
    expect(fmtHHMM(0)).toBe("00:00");
  });

  it("detects time inside a slot string", () => {
    const now = new Date("2025-03-27T06:15:00.000Z");
    expect(isCurrentlyInSlot("ఉ 06:00 - సా 07:30", now)).toBe(true);
    expect(isCurrentlyInSlot("ఉ 08:00 - ఉ 09:00", now)).toBe(false);
  });

  it("returns the correct Sandhya window for a morning time", () => {
    const now = new Date(2025, 2, 27, 6, 15);
    const result = getSandhyaWindow(now, 6.5, 18.5);
    expect(result.type).toBe("Pratah");
    expect(result.label).toContain("ప్రాతః");
    expect(result.minutesLeft).toBeGreaterThan(0);
  });

  it("recognizes special days from tithi text", () => {
    expect(getSpecialDay("ఏకాదశి", false)).toBe("ekadasi");
    expect(getSpecialDay("పౌర్ణమి", false)).toBe("pournami");
    expect(getSpecialDay("అమావాస్య", false)).toBe("amavasya");
    expect(getSpecialDay("ఏదో టిథి", true)).toBe("ugadi");
  });

  it("detects Ugadi dates within the expected range", () => {
    expect(isUgadiToday(new Date(2025, 2, 27))).toBe(true);
    expect(isUgadiToday(new Date(2025, 3, 10))).toBe(true);
    expect(isUgadiToday(new Date(2025, 4, 1))).toBe(false);
  });
});
