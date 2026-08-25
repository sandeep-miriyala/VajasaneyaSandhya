"use client";

// SandhyaReminderButton.tsx
//
// One button on the landing page: "🔔 రిమైండర్". Opens a small panel
// with three toggles (ప్రాతః / మాధ్యాహ్నిక / సాయంత్ర), ALL OFF by
// default — this is opt-in, never enabled automatically.
//
// Timing: 15 minutes before each sandhya, computed from REAL sunrise/
// sunset (srH/ssH from calcForDate) rather than fixed clock hours —
// prāthaḥ ≈ sunrise, mādhyāhnika ≈ solar noon (midpoint of sunrise/
// sunset), sāyantara ≈ sunset. Falls back to the fixed-hour rule only
// if sunrise/sunset data isn't available (e.g. no location yet).
//
// ⚠️ LIMITATION: uses the browser Notification API with an in-page
// timer, not a real background push notification. Fires reliably if
// the app is open (or was opened earlier and left running); does NOT
// wake a fully closed browser like a native alarm would. A true
// always-fires-even-when-closed reminder needs Web Push + a server
// (VAPID keys, subscription storage) — a separate, bigger feature.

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
  // Default: everything OFF. Opt-in only, never on by default.
  return { morning: false, midday: false, evening: false };
}

function savePrefs(prefs: ReminderPrefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {}
}

/** Returns today's target Date for each sandhya, using real sunrise/
    sunset when available, otherwise the fixed-hour fallback rule. */
function computeSandhyaTimesForToday(location?: LocationProp): Record<SandhyaKey, Date | null> {
  const today = new Date();

  try {
    const p = calcForDate(today, location?.lat, location?.lng);
    // srH / ssH expected as decimal hours (e.g. 5.97 for 5:58am) —
    // matches the fields already used elsewhere (PanchangamuPage).
    const srH = (p as any).srH;
    const ssH = (p as any).ssH;
    if (typeof srH === "number" && typeof ssH === "number") {
      const toDate = (decimalHour: number) => {
        const d = new Date(today);
        d.setHours(Math.floor(decimalHour), Math.round((decimalHour % 1) * 60), 0, 0);
        return d;
      };
      const noonH = (srH + ssH) / 2;
      return {
        morning: toDate(srH),
        midday: toDate(noonH),
        evening: toDate(ssH),
      };
    }
  } catch {
    // fall through to fixed-hour fallback below
  }

  // Fallback — fixed clock-hour rule (used only when sun data isn't
  // available yet, e.g. before location permission is granted).
  const at = (h: number, m = 0) => {
    const d = new Date(today);
    d.setHours(h, m, 0, 0);
    return d;
  };
  return {
    morning: at(5),
    midday: at(12, 30),
    evening: at(18),
  };
}

function scheduleNotification(key: SandhyaKey, targetTime: Date, timeoutsRef: React.MutableRefObject<number[]>) {
  const reminderTime = new Date(targetTime.getTime() - REMINDER_LEAD_MIN * 60 * 1000);
  const msUntil = reminderTime.getTime() - Date.now();

  // Skip if already past for today — will pick up again tomorrow on
  // next scheduling pass (see the daily re-schedule effect below).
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

export default function SandhyaReminderButton({ location }: { location?: LocationProp }) {
  const [open, setOpen] = useState(false);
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

  // (Re)schedule today's reminders whenever prefs or location change.
  // Clears old timers first so toggling a preference doesn't double-fire.
  useEffect(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];

    if (permissionState !== "granted") return;

    const times = computeSandhyaTimesForToday(location);
    (Object.keys(prefs) as SandhyaKey[]).forEach((key) => {
      if (prefs[key] && times[key]) {
        scheduleNotification(key, times[key]!, timeoutsRef);
      }
    });

    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [prefs, location, permissionState]);

  const toggle = useCallback(
    async (key: SandhyaKey) => {
      // Ask for permission only at the moment someone actually opts in
      // to their first reminder — never on page load, never unprompted.
      if (permissionState === "default" && !prefs[key]) {
        const result = await Notification.requestPermission();
        setPermissionState(result);
        if (result !== "granted") return; // don't flip the toggle if denied
      }
      if (permissionState === "denied") return;

      const next = { ...prefs, [key]: !prefs[key] };
      setPrefs(next);
      savePrefs(next);
    },
    [prefs, permissionState]
  );

  const anyOn = prefs.morning || prefs.midday || prefs.evening;

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition"
        style={{
          background: anyOn ? "var(--nav-active-bg)" : "color-mix(in srgb, var(--nav-bg) 6%, transparent)",
          border: "1px solid color-mix(in srgb, var(--nav-bg) 33%, transparent)",
          color: anyOn ? "var(--nav-active-fg)" : "var(--nav-bg)",
          fontSize: ".85rem",
        }}
      >
        🔔 {anyOn ? "రిమైండర్ ఆన్‌లో ఉంది" : "రిమైండర్ సెట్ చేయండి"}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 mt-2 rounded-xl py-2 z-50"
          style={{
            background: "var(--card-bg)",
            border: "1.5px solid var(--border-color)",
            boxShadow: "0 8px 24px var(--shadow)",
            width: 260,
          }}
        >
          <p style={{ color: "var(--text-muted)", fontSize: ".75rem", padding: "0 1rem", margin: "0 0 .5rem" }}>
            సంధ్యావందనానికి {REMINDER_LEAD_MIN} నిమిషాల ముందు గుర్తు చేస్తాము
          </p>

          {permissionState === "unsupported" && (
            <p style={{ color: "var(--error)", fontSize: ".8rem", padding: "0 1rem" }}>
              మీ బ్రౌజర్‌లో నోటిఫికేషన్ సదుపాయం లేదు.
            </p>
          )}

          {permissionState === "denied" && (
            <p style={{ color: "var(--error)", fontSize: ".8rem", padding: "0 1rem" }}>
              నోటిఫికేషన్ అనుమతి నిరాకరించారు — బ్రౌజర్ సెట్టింగ్స్‌లో అనుమతించండి.
            </p>
          )}

          {(Object.keys(SANDHYA_META) as SandhyaKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => toggle(key)}
              disabled={permissionState === "unsupported" || permissionState === "denied"}
              className="w-full flex items-center justify-between px-4 py-2.5 text-sm"
              style={{ color: "var(--text-main)", background: "transparent", border: "none", cursor: "pointer" }}
            >
              <span>
                {SANDHYA_META[key].icon} {SANDHYA_META[key].label}
              </span>
              <span
                aria-hidden="true"
                style={{
                  width: 38,
                  height: 22,
                  borderRadius: 999,
                  background: prefs[key] ? "var(--nav-active-bg)" : "var(--border-subtle)",
                  position: "relative",
                  transition: "background 0.15s",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: 2,
                    left: prefs[key] ? 18 : 2,
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: "#fff",
                    transition: "left 0.15s",
                  }}
                />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}