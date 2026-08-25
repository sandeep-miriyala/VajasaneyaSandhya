"use client";

// SandhyaReminderCard.tsx
//
// REDESIGNED from a small pill-button-with-hidden-dropdown into a
// plain, always-visible card — same reasoning as the earlier menu-
// simplification discussion: 60+/low-tech-literacy users need things
// visible and obvious, not hidden behind a click they have to think
// to discover. A dropdown someone has to find and tap first is worse
// UX for this audience than a card that's just... there.
//
// "Off by default" now means what it should: the underlying reminder
// PREFERENCE defaults to off (no toggle pre-enabled) — not that the
// controls themselves are hidden from view.
//
// Timing: real sunrise/sunset (srH/ssH from calcForDate), 15 minutes
// before ప్రాతః/మాధ్యాహ్నిక/సాయంత్ర. Falls back to fixed clock hours
// only if sun data isn't available.
//
// ⚠️ Same limitation as before: browser Notification API + in-page
// timer, not a true background push notification — fires reliably
// while the app is open/recently open, not from a fully closed browser.

import { useEffect, useState, useCallback, useRef } from "react";
import { calcForDate } from "@/components/PanchangaCard";

type LocationProp = { lat: number; lng: number; city?: string } | null;
type SandhyaKey = "morning" | "midday" | "evening";

interface ReminderPrefs {
  morning: boolean;
  midday: boolean;
  evening: boolean;
}

const STORAGE_KEY = "vsv_sandhya_reminders";
const REMINDER_LEAD_MIN = 15;

const SANDHYA_META: Record<SandhyaKey, { label: string; icon: string; message: string }> = {
  morning: { label: "ప్రాతః సంధ్య", icon: "🌅", message: "ప్రాతః సంధ్యావందనానికి 15 నిమిషాలు మిగిలింది 🙏" },
  midday: { label: "మాధ్యాహ్నిక సంధ్య", icon: "☀️", message: "మాధ్యాహ్నిక సంధ్యావందనానికి 15 నిమిషాలు మిగిలింది 🙏" },
  evening: { label: "సాయంత్ర సంధ్య", icon: "🌇", message: "సాయంత్ర సంధ్యావందనానికి 15 నిమిషాలు మిగిలింది 🙏" },
};

function loadPrefs(): ReminderPrefs {
  if (typeof window === "undefined") return { morning: false, midday: false, evening: false };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { morning: false, midday: false, evening: false };
}

function savePrefs(prefs: ReminderPrefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {}
}

function computeSandhyaTimesForToday(location?: LocationProp): Record<SandhyaKey, Date | null> {
  const today = new Date();
  try {
    const p = calcForDate(today, location?.lat, location?.lng);
    const srH = (p as any).srH;
    const ssH = (p as any).ssH;
    if (typeof srH === "number" && typeof ssH === "number") {
      const toDate = (decimalHour: number) => {
        const d = new Date(today);
        d.setHours(Math.floor(decimalHour), Math.round((decimalHour % 1) * 60), 0, 0);
        return d;
      };
      return { morning: toDate(srH), midday: toDate((srH + ssH) / 2), evening: toDate(ssH) };
    }
  } catch {}
  const at = (h: number, m = 0) => {
    const d = new Date(today);
    d.setHours(h, m, 0, 0);
    return d;
  };
  return { morning: at(5), midday: at(12, 30), evening: at(18) };
}

function scheduleNotification(key: SandhyaKey, targetTime: Date, timeoutsRef: React.MutableRefObject<number[]>) {
  const reminderTime = new Date(targetTime.getTime() - REMINDER_LEAD_MIN * 60 * 1000);
  const msUntil = reminderTime.getTime() - Date.now();
  if (msUntil <= 0) return;
  const id = window.setTimeout(() => {
    if (Notification.permission === "granted") {
      new Notification(`${SANDHYA_META[key].icon} ${SANDHYA_META[key].label}`, {
        body: SANDHYA_META[key].message,
        icon: "/icons/icon-192x192.png",
      });
    }
  }, msUntil);
  timeoutsRef.current.push(id);
}

export default function SandhyaReminderCard({ location }: { location?: LocationProp }) {
  const [prefs, setPrefs] = useState<ReminderPrefs>({ morning: false, midday: false, evening: false });
  const [permissionState, setPermissionState] = useState<NotificationPermission | "unsupported">("default");
  const timeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    setPrefs(loadPrefs());
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermissionState(Notification.permission);
    } else {
      setPermissionState("unsupported");
    }
  }, []);

  useEffect(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
    if (permissionState !== "granted") return;
    const times = computeSandhyaTimesForToday(location);
    (Object.keys(prefs) as SandhyaKey[]).forEach((key) => {
      if (prefs[key] && times[key]) scheduleNotification(key, times[key]!, timeoutsRef);
    });
    return () => timeoutsRef.current.forEach((id) => window.clearTimeout(id));
  }, [prefs, location, permissionState]);

  const toggle = useCallback(
    async (key: SandhyaKey) => {
      if (permissionState === "default" && !prefs[key]) {
        const result = await Notification.requestPermission();
        setPermissionState(result);
        if (result !== "granted") return;
      }
      if (permissionState === "denied") return;
      const next = { ...prefs, [key]: !prefs[key] };
      setPrefs(next);
      savePrefs(next);
    },
    [prefs, permissionState]
  );

  return (
    <section aria-labelledby="reminder-card-title" className="mb-6">
      <div
        className="content-surface"
        style={{
          borderRadius: 20,
          padding: "1.1rem 1.25rem",
          boxShadow: "0 4px 16px var(--shadow)",
          border: "1px solid var(--border-color)",
        }}
      >
        <h2 id="reminder-card-title" style={{ color: "var(--nav-bg)", fontWeight: 800, fontSize: "1.05rem", margin: "0 0 .3rem" }}>
          🔔 సంధ్యావందన గుర్తు
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: ".85rem", margin: "0 0 1rem" }}>
          సమయానికి {REMINDER_LEAD_MIN} నిమిషాల ముందు మీకు గుర్తు చేస్తాము — కావాలంటే ఆన్ చేయండి
        </p>

        {permissionState === "unsupported" && (
          <p style={{ color: "var(--error)", fontSize: ".9rem", margin: "0 0 .5rem" }}>
            ⚠️ మీ బ్రౌజర్‌లో ఈ సదుపాయం లేదు.
          </p>
        )}
        {permissionState === "denied" && (
          <p style={{ color: "var(--error)", fontSize: ".9rem", margin: "0 0 .5rem" }}>
            ⚠️ అనుమతి నిరాకరించారు — ఫోన్ సెట్టింగ్స్‌లో అనుమతించండి.
          </p>
        )}

        <div className="flex flex-col gap-2.5">
          {(Object.keys(SANDHYA_META) as SandhyaKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => toggle(key)}
              disabled={permissionState === "unsupported" || permissionState === "denied"}
              className="flex items-center justify-between w-full rounded-2xl"
              style={{
                padding: "1rem 1.1rem",
                minHeight: 64,
                background: prefs[key] ? "color-mix(in srgb, var(--nav-active-bg) 15%, transparent)" : "var(--bg-subtle)",
                border: prefs[key] ? "2px solid var(--nav-active-bg)" : "1.5px solid var(--border-color)",
                cursor: permissionState === "unsupported" || permissionState === "denied" ? "not-allowed" : "pointer",
                opacity: permissionState === "unsupported" || permissionState === "denied" ? 0.5 : 1,
              }}
            >
              <span className="flex items-center gap-3">
                <span style={{ fontSize: "1.6rem" }}>{SANDHYA_META[key].icon}</span>
                <span style={{ color: "var(--text-main)", fontWeight: 700, fontSize: "1.05rem" }}>
                  {SANDHYA_META[key].label}
                </span>
              </span>

              {/* Plain, unambiguous text state instead of a small toggle
                  switch someone has to interpret visually — "ఆన్" / "ఆఫ్"
                  reads clearly at a glance, no icon-literacy needed. */}
              <span
                style={{
                  fontWeight: 800,
                  fontSize: ".95rem",
                  padding: ".35rem .9rem",
                  borderRadius: 999,
                  background: prefs[key] ? "var(--nav-active-bg)" : "var(--border-color)",
                  color: prefs[key] ? "var(--nav-active-fg)" : "var(--text-onNav)",
                }}
              >
                {prefs[key] ? "ఆన్ ✓" : "ఆఫ్"}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}