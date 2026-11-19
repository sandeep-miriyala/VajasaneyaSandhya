"use client";

// Menu colour: the reader picks the header colour.
// Choices = site colours + YuktAI ACCENT_PRESETS. The choice stays on this
// device only (localStorage); nothing is sent anywhere.
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ACCENT_PRESETS, contrastRatio } from "@yuktishaalaa/yuktai";
import { useSelector } from "@tanstack/react-store";
import { hydrateSettings, settingsStore, updateSettings } from "@/lib/settings/store";

const rgb = (hex: string): [number, number, number] =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

type Choice = { value: string; te: string };

const SITE: Choice[] = [
  { value: "", te: "సైట్ రంగు (ఆలయ ఇండిగో)" },
  { value: "#5c1a1b", te: "కుంకుమ మెరూన్" },
];
const CHOICES: Choice[] = [
  ...SITE,
  ...ACCENT_PRESETS.map((p) => ({ value: p.value, te: p.te })),
];

const GOLD = "#d4a017";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function mix(hex: string, toward: string, t: number) {
  const a = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(toward.slice(i, i + 2), 16));
  return "#" + a.map((v, i) => Math.round(v * (1 - t) + b[i] * t).toString(16).padStart(2, "0")).join("");
}

/** Puts the chosen colour on <html> as CSS variables. "" = site default. */
function applyNavColor(color: string) {
  const root = document.documentElement;
  const vars = ["--nav-bg", "--nav-border", "--nav-btn-bg", "--nav-btn-hover", "--nav-active-bg", "--nav-active-fg", "--nav-brand", "--text-onNav"];
  if (!color) {
    vars.forEach((v) => root.style.removeProperty(v));
    root.removeAttribute("data-nav-color");
    return;
  }
  // Gold "active" pill only where it still stands out from the bar (3:1);
  // otherwise a white pill with the bar colour as its text.
  const goldOk = contrastRatio(rgb(GOLD), rgb(color)) >= 3;
  root.style.setProperty("--nav-bg", color);
  root.style.setProperty("--nav-border", mix(color, "#000000", 0.35));
  root.style.setProperty("--nav-btn-bg", mix(color, "#000000", 0.18));
  root.style.setProperty("--nav-btn-hover", mix(color, "#000000", 0.32));
  root.style.setProperty("--nav-active-bg", goldOk ? GOLD : "#ffffff");
  root.style.setProperty("--nav-active-fg", goldOk ? "#241a04" : color);
  root.style.setProperty("--nav-brand", goldOk ? GOLD : "#ffffff");
  root.style.setProperty("--text-onNav", "#ffffff");
  root.setAttribute("data-nav-color", color);
}

export default function NavColorPicker() {
  // TanStack Store: menu రంగు ఒకే చోట (సెట్టింగ్స్ store), localStorage లో భద్రం
  const color = useSelector(settingsStore, (s) => s.navColor);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  // read the saved colour before first paint
  useIsoLayoutEffect(() => {
    hydrateSettings();
    const saved = settingsStore.state.navColor;
    if (saved && !CHOICES.some((c) => c.value === saved)) updateSettings({ navColor: "" });
  }, []);

  // store మారినప్పుడల్లా (ఈ picker లేదా సెట్టింగ్స్ పేజీ నుంచి) రంగు వేయడం
  useIsoLayoutEffect(() => {
    applyNavColor(color);
  }, [color]);

  // close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (value: string) => updateSettings({ navColor: value });

  return (
    <div className="navcolor" ref={boxRef}>
      <button
        type="button"
        className="navcolor-btn"
        aria-label="మెనూ రంగు మార్చండి"
        title="మెనూ రంగు"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="navcolor-dot" style={{ background: color || "#20204f" }} aria-hidden="true" />
      </button>

      {open && (
        <div id={listId} className="navcolor-panel" role="radiogroup" aria-label="మెనూ రంగు">
          <p className="navcolor-title">మెనూ రంగు</p>
          {CHOICES.map((c) => {
            const on = color === c.value;
            return (
              <label key={c.value || "site"} className={on ? "navcolor-opt is-on" : "navcolor-opt"}>
                <input
                  type="radio"
                  name="vs-nav-color"
                  checked={on}
                  onChange={() => choose(c.value)}
                />
                <span className="navcolor-swatch" style={{ background: c.value || "#20204f" }} aria-hidden="true" />
                {c.te}
              </label>
            );
          })}
          <p className="navcolor-note">ఈ పరికరంలో మాత్రమే గుర్తుంటుంది.</p>
        </div>
      )}
    </div>
  );
}
