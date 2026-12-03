// Backup / restore: ఈ site మీ పరికరంలో దాచిన వివరాలన్నీ ఒక file గా — server కి ఏమీ వెళ్ళదు.
// కొత్త ఫోన్‌కి మారినప్పుడు ఆ file తో మళ్ళీ తెచ్చుకోవచ్చు.

export const BACKUP_APP = "vajasaneyasandhya";

/** Backup లోకి రాకూడనివి: తాత్కాలిక cache, మళ్ళీ తయారయ్యేవి */
const SKIP = [/^vs-query-cache$/, /^imageList$/, /^wallpapers-cache/, /^_/, /^ga/i, /^workbox/i, /^next/i];

/** తెలిసిన keys కి మనుషులకు అర్థమయ్యే పేర్లు (తెలియనివి key పేరుతోనే) */
const LABELS: [RegExp, string][] = [
  [/^sandyam_family/, "కుటుంబ సభ్యుల సాధన"],
  [/^sandyam_practice|practice/i, "సాధన ట్రాకర్ (జపాల లెక్క)"],
  [/^sankalpam_location/, "క్షేత్ర సంకల్పం ప్రాంతం"],
  [/^swaramala_|^vsv_radio/, "రేడియో ఎంపికలు"],
  [/pravar|gotra/i, "ప్రవర, గోత్రం"],
  [/^vs-abdikam$/, "మన తిథుల జాబితా"],
  [/^vsv_location$/, "మీ ప్రాంతం"],
  [/^mantraFont|^vs-nav-color$|^theme-mode$/, "ఫాంట్, రంగు, theme సెట్టింగ్స్"],
  [/^chat_/, "కుటుంబ chat పేరు / room"],
  [/anushtan|tracker/i, "అనుష్ఠానం"],
];

export type BackupFile = {
  app: string;
  version: 1;
  created: string;
  data: Record<string, string>;
};

export function backupKeys(): string[] {
  const keys: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && !SKIP.some((r) => r.test(k))) keys.push(k);
    }
  } catch {}
  return keys.sort();
}

export function labelFor(key: string): string {
  return LABELS.find(([r]) => r.test(key))?.[1] ?? key;
}

/** ఏ రకాల వివరాలు దాచబడ్డాయో (పునరావృతం లేకుండా) */
export function backupSummary(keys = backupKeys()): string[] {
  return Array.from(new Set(keys.map(labelFor)));
}

export function makeBackup(): BackupFile {
  const data: Record<string, string> = {};
  for (const k of backupKeys()) {
    try {
      const v = localStorage.getItem(k);
      if (v != null) data[k] = v;
    } catch {}
  }
  return { app: BACKUP_APP, version: 1, created: new Date().toISOString(), data };
}

/** File చదివి సరిచూడడం — రాయడం కాదు */
export async function readBackup(file: File): Promise<BackupFile> {
  if (file.size > 5 * 1024 * 1024) throw new Error("ఈ file చాలా పెద్దది (5MB కంటే ఎక్కువ).");
  let obj: unknown;
  try {
    obj = JSON.parse(await file.text());
  } catch {
    throw new Error("ఇది సరైన backup file కాదు (JSON కాదు).");
  }
  const b = obj as Partial<BackupFile>;
  if (!b || b.app !== BACKUP_APP || b.version !== 1 || typeof b.data !== "object" || !b.data) {
    throw new Error("ఇది ఈ site backup file కాదు.");
  }
  for (const [k, v] of Object.entries(b.data)) {
    if (typeof k !== "string" || typeof v !== "string") throw new Error("Backup file లో తప్పు వివరాలు ఉన్నాయి.");
  }
  return b as BackupFile;
}

/** వివరాలను ఈ పరికరంలోకి రాయడం (ఉన్నవి మారతాయి, మిగతావి అలాగే) */
export function applyBackup(b: BackupFile): number {
  let n = 0;
  for (const [k, v] of Object.entries(b.data)) {
    if (SKIP.some((r) => r.test(k))) continue;
    try {
      localStorage.setItem(k, v);
      n++;
    } catch {}
  }
  return n;
}
