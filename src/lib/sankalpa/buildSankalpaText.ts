import type { DvipaEntry } from "./dvipaMapping";


export function buildSankalpaText(agent: unknown, region: DvipaEntry): string {
  const r = (agent ?? {}) as Record<string, unknown>;
  const vara = r.vara as string | undefined;
  const tithi = r.tithi as string | undefined;
  const paksha = r.paksha as string | undefined;
  const nakshatra = r.nakshatra as string | undefined;
  const yoga = r.yoga as string | undefined;
  const karana = r.karana as string | undefined;

  const openingLine = `ఓం విష్ణుర్విష్ణుర్విష్ణుః। శ్రీమద్భగవతో మహాపురుషస్య విష్ణోరాజ్ఞయా ప్రవర్తమానస్య అద్య బ్రహ్మణః ద్వితీయపరార్ధే శ్వేతవరాహకల్పే వైవస్వతమన్వంతరే కలియుగే ప్రథమపాదే ${region.sankalpaLine}`;

  const parts: string[] = [];
  if (vara) parts.push(vara);
  if (paksha) parts.push(paksha);
  if (tithi) parts.push(`${tithi} తిథౌ`);
  if (nakshatra) parts.push(`${nakshatra} నక్షత్రయుక్తాయాం`);
  if (yoga) parts.push(`${yoga} యోగే`);
  if (karana) parts.push(`${karana} కరణే`);
  parts.push("శుభయోగే శుభకరణే ఏవంగుణ విశేషణ విశిష్టాయాం శుభతిథౌ");

  return `${openingLine} ${parts.join(" ")}`;
}

export interface PanchangamSummary {
  vara?: string;
  paksha?: string;
  tithi?: string;
  nakshatra?: string;
}

export function extractPanchangamSummary(agent: unknown): PanchangamSummary {
  const r = (agent ?? {}) as Record<string, unknown>;
  return {
    vara: r.vara as string | undefined,
    paksha: r.paksha as string | undefined,
    tithi: r.tithi as string | undefined,
    nakshatra: r.nakshatra as string | undefined,
  };
}