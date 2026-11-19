// TanStack Store: చదివేవారి సెట్టింగ్స్ ఒకే చోట.
// ఫాంట్, అక్షర పరిమాణం, menu రంగు — ఏ component మార్చినా మిగతావి వెంటనే తెలుసుకుంటాయి.
// పాత localStorage keys నే వాడుతుంది, కాబట్టి ఇప్పటికే సేవ్ చేసినవి పోవు.
import { Store } from "@tanstack/react-store";

export type Settings = {
  fontFamily: string | null; // null = default
  fontSize: number | null;
  navColor: string; // "" = సైట్ రంగు
};

const KEYS = {
  fontFamily: "mantraFontFamily",
  fontSize: "mantraFontSize",
  navColor: "vs-nav-color",
} as const;

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null || value === "") localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
}

export const settingsStore = new Store<Settings>({
  fontFamily: null,
  fontSize: null,
  navColor: "",
});

let hydrated = false;
/** మొదటిసారి browser లో localStorage నుంచి చదవడం (ఒక్కసారే). */
export function hydrateSettings() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const size = Number(read(KEYS.fontSize));
  settingsStore.setState(() => ({
    fontFamily: read(KEYS.fontFamily),
    fontSize: Number.isFinite(size) && size > 0 ? size : null,
    navColor: read(KEYS.navColor) ?? "",
  }));
}

/** ఒక సెట్టింగ్ మార్చి, localStorage లో కూడా భద్రం చేయడం. */
export function updateSettings(patch: Partial<Settings>) {
  settingsStore.setState((prev) => ({ ...prev, ...patch }));
  if ("fontFamily" in patch) write(KEYS.fontFamily, patch.fontFamily ?? null);
  if ("fontSize" in patch) write(KEYS.fontSize, patch.fontSize == null ? null : String(patch.fontSize));
  if ("navColor" in patch) write(KEYS.navColor, patch.navColor ?? "");
}
