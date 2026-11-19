"use client";

import { useEffect, useState } from "react";
import { calcForDate } from "@/components/PanchangaCard";

import {
  Container,
  Paper,
  Typography,
  Box,
  IconButton,
} from "@yuktishaalaa/yuktai/ui";
import { ChevronLeft as ChevronLeftIcon } from "../../lib/yuktai-icons";
import { ChevronRight as ChevronRightIcon } from "../../lib/yuktai-icons";

const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function PanchangamuPage() {
  /* ---------------- Mount Guard ----------------
     Kept — still needed, but for a different reason than before.
     calcForDate(new Date()) depends on the actual clock, and a
     server-rendered "now" can differ from the browser's "now" by a
     few milliseconds (or more, across a timezone-misconfigured
     server), which React flags as a hydration mismatch. Waiting for
     mount avoids that; it's no longer about loading/error at all. */
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  /* ---------------- Date State ---------------- */
  const [selectedDate, setSelectedDate] = useState(new Date());

  /* ---------------- URL sync ----------------
     ఎంచుకున్న తేదీ URL లో ?date=YYYY-MM-DD గా ఉంటుంది. ఆ link పంపితే
     అవతలివారికీ అదే రోజు పంచాంగం తెరుచుకుంటుంది. */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("date");
    const m = q && /^(\d{4})-(\d{2})-(\d{2})$/.exec(q);
    if (m) {
      const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      if (!Number.isNaN(d.getTime())) setSelectedDate(d);
    }
  }, []);
  useEffect(() => {
    if (!mounted) return;
    const y = selectedDate.getFullYear();
    const mo = String(selectedDate.getMonth() + 1).padStart(2, "0");
    const da = String(selectedDate.getDate()).padStart(2, "0");
    const url = new URL(window.location.href);
    url.searchParams.set("date", `${y}-${mo}-${da}`);
    window.history.replaceState(window.history.state, "", url);
  }, [selectedDate, mounted]);

  const changeDay = (delta: number) => {
    setSelectedDate((d) => {
      const next = new Date(d);
      next.setDate(next.getDate() + delta);
      return next;
    });
  };

  if (!mounted) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h4" gutterBottom>
            📅 పంచాంగము
          </Typography>
        </Paper>
      </Container>
    );
  }

  /* ---------------- CLIENT RENDER ----------------
     No loading/error branches — calcForDate returns synchronously,
     so `p` below is always ready the moment this renders. */
  const p = calcForDate(selectedDate);

  const rows: { label: string; value: string; sub?: string }[] = [
    { label: "వారం", value: p.vara },
    { label: "సంవత్సరం", value: `శ్రీ ${p.samvatsara} నామ సంవత్సరం` },
    { label: "అయనం / ఋతువు", value: `${p.ayana}, ${p.ritu} ఋతువు` },
    { label: "మాసం / పక్షం", value: `${p.masa} మాసము, ${p.paksha}` },
    { label: "తిథి", value: `${p.tithi} — ${p.tithiEnd}`, sub: `తదుపరి: ${p.tithiNext}` },
    { label: "నక్షత్రం", value: `${p.nak} — ${p.nakEnd}`, sub: `తదుపరి: ${p.nakNext}` },
    { label: "యోగం", value: `${p.yoga} — ${p.yogaEnd}`, sub: `తదుపరి: ${p.yogaNext}` },
    { label: "కరణం", value: `${p.karana} → ${p.karana2}` },
    { label: "సూర్యరాశి", value: p.sunRashi },
    { label: "చంద్రరాశి", value: p.moonRashi },
    { label: "సూర్యోదయం", value: p.sunrise },
    { label: "సూర్యాస్తమయం", value: p.sunset },
    { label: "వర్జ్యము", value: p.varjyam },
    { label: "అమృతకాలం", value: p.amritakalam },
    { label: "దుర్ముహూర్తం", value: p.durmuhurtam },
  ];

  const kaalas = [
    { label: "రాహుకాలము", value: p.rahuKaal },
    { label: "యమగండము", value: p.yamaGanda },
    { label: "గుళికకాలము", value: p.guliKaal },
  ];

  return (
    <Container maxWidth="md" sx={{ mt: 4 }} className="pg-wrap">
      <Paper elevation={3} sx={{ p: 4 }} className="pg-card">
        {/* Title */}
        <Typography component="h1" variant="h4" align="center" gutterBottom sx={{ fontWeight: "bold" }}>
          📅 పంచాంగము
        </Typography>

        {/* Date navigation */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 2, mb: 3 }}>
          <IconButton onClick={() => changeDay(-1)} aria-label="ముందు రోజు">
            <ChevronLeftIcon />
          </IconButton>
          <Typography sx={{ fontWeight: 700, minWidth: 220, textAlign: "center" }}>
            {selectedDate.toLocaleDateString("te-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </Typography>
          <IconButton onClick={() => changeDay(1)} aria-label="తరువాతి రోజు">
            <ChevronRightIcon />
          </IconButton>
        </Box>

        {/* ఏ తేదీకైనా నేరుగా + ఈరోజు */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 3, flexWrap: "wrap" }}>
          <label className="pg-date">
            <span>తేదీ</span>
            <input
              type="date"
              value={isoDate(selectedDate)}
              onChange={(e) => {
                const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e.target.value);
                if (m) setSelectedDate(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
              }}
            />
          </label>
          {isoDate(selectedDate) !== isoDate(new Date()) && (
            <button type="button" className="pg-today" onClick={() => setSelectedDate(new Date())}>
              ఈరోజు
            </button>
          )}
        </Box>

        {/* Panchang rows */}
        <Box sx={{ display: "flex", flexDirection: "column" }}>
          {rows.map((r, i) => (
            <Box
              key={i}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                py: 1.4,
                borderBottom: i < rows.length - 1 ? "1px solid var(--border-subtle)" : "none",
              }}
            >
              <Typography className="pg-label" sx={{ color: "var(--text-muted)", fontWeight: 600, width: 140, flexShrink: 0 }}>
                {r.label}
              </Typography>
              <Box sx={{ textAlign: "right" }}>
                {r.value.split(" మరియు ").map((v, j) => (
                  <Typography key={j} sx={{ color: "var(--text-main)", fontWeight: 700 }}>{v}</Typography>
                ))}
                {r.sub && (
                  <Typography sx={{ color: "var(--link)", fontSize: "0.78rem", mt: 0.3 }}>{r.sub}</Typography>
                )}
              </Box>
            </Box>
          ))}
        </Box>

        {/* అశుభ కాలాలు */}
        <Typography sx={{ mt: 3, mb: 1, fontWeight: 700, fontSize: "0.78rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          అశుభ కాలాలు
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {kaalas.map((k, i) => (
            <Box
              key={i}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderRadius: 2,
                px: 2,
                py: 1.4,
                border: "1px solid var(--error)",
                background: "var(--error-bg)",
              }}
            >
              <Typography sx={{ color: "var(--error)", fontWeight: 700, fontSize: "0.9rem" }}>{k.label}</Typography>
              <Typography sx={{ color: "var(--error)", fontWeight: 600, fontSize: "0.9rem" }}>{k.value}</Typography>
            </Box>
          ))}
        </Box>

        <Typography align="center" sx={{ mt: 3, fontSize: "0.75rem", color: "var(--text-muted)" }}>
          * హైదరాబాద్ సూర్యోదయం, లాహిరి అయనాంశ ఆధారంగా ఈ పరికరంలోనే లెక్కించినది. ముఖ్యమైన కార్యాలకు మీ పురోహితుని / స్థానిక పంచాంగాన్ని సంప్రదించండి.
        </Typography>
      </Paper>
    </Container>
  );
}