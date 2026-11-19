"use client";

import React, { useEffect, useState } from "react";
import { calcForDate } from "@/components/PanchangaCard";
import {
  Paper,
  Typography,
  Container,
  Chip,
  Stack,
  Card,
  CardContent,
  Button,
} from "@yuktishaalaa/yuktai/ui";
import { ArrowBack as ArrowBackIcon } from "../../lib/yuktai-icons";
import { CalendarToday as CalendarTodayIcon } from "../../lib/yuktai-icons";
import { Star as StarIcon } from "../../lib/yuktai-icons";
import { FormatAlignLeft as FormatAlignLeftIcon } from "../../lib/yuktai-icons";
import Link from "next/link";

const EXAMPLE_DATES: [number, number, number][] = [[2026, 2, 19], [2026, 2, 20], [2026, 3, 19], [2026, 10, 19]];

/** చేత్తో రాసిన ఉదాహరణలు తప్పుగా ఉండేవి; ఇప్పుడు అదే engine (calcForDate) తో, పేజీ తెరిచాక లెక్కిస్తాం */
function LiveExamples() {
  const [rows, setRows] = useState<{ label: string; p: ReturnType<typeof calcForDate> }[] | null>(null);
  useEffect(() => {
    setRows(
      EXAMPLE_DATES.map(([y, m, d]) => {
        const dt = new Date(y, m, d);
        return {
          label: dt.toLocaleDateString("te-IN", { day: "numeric", month: "long", year: "numeric", weekday: "long" }),
          p: calcForDate(dt),
        };
      }),
    );
  }, []);
  if (!rows) return <Typography color="text.secondary">లెక్కిస్తోంది…</Typography>;
  return (
    <Stack spacing={3}>
      {rows.map(({ label, p }, i) => (
        <div key={label}>
          <Typography variant="h6" fontWeight="bold">{i + 1}. {label}</Typography>
          <Typography variant="body1">మాసం: {p.masa} · {p.paksha}</Typography>
          <Typography variant="body1">తిథి: {p.tithi} ({p.tithiEnd})</Typography>
          <Typography variant="body1">నక్షత్రం: {p.nak} ({p.nakEnd})</Typography>
          <Typography variant="body1">యోగం: {p.yoga} ({p.yogaEnd})</Typography>
          <Typography variant="body1">కరణం: {p.karana} → {p.karana2}</Typography>
          <Typography variant="body1">సూర్యోదయం: {p.sunrise} · సూర్యాస్తమయం: {p.sunset}</Typography>
        </div>
      ))}
    </Stack>
  );
}

const PanchangExplanationPage = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Header */}
      <Paper elevation={3} sx={{ p: 4, mb: 6, textAlign: "center", position: "relative" }}>
        <Link href="/panchangamu" aria-label="పంచాంగం పేజీకి వెనక్కి" style={{ position: "absolute", left: 16, top: 16 }}>
          <ArrowBackIcon color="primary" />
        </Link>

        <Typography component="h1" variant="h3" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
          <CalendarTodayIcon sx={{ mr: 1 }} /> 📚 పంచాంగం ఎలా పని చేస్తుంది
        </Typography>
        <Typography variant="h5" color="text.secondary" sx={{ mb: 2 }}>
          సాధారణ ఫార్ములాతో సమీక్ష
        </Typography>
        <Chip
          label="లహిరి అయనాంశం | తెలుగు పంచాంగం"
          color="primary"
          size="medium"
          sx={{
            fontSize: "1.1rem",
            height: 42,
            fontWeight: 600,
          }}
        />
      </Paper>

      {/* Introduction Section */}
      <Paper sx={{ p: 4, mb: 6 }}>
        <Typography variant="body1" paragraph fontSize="1.2rem" lineHeight={1.8}>
          పంచాంగం అనేది హిందూ పండుగల, సాధనల, మరియు ముహూర్తాల కోసం ఉపయోగించే క్యాలెండర్.
          ఇది కొన్ని ముఖ్యమైన అంశాలను సూచిస్తుంది: <strong>తిథి, నక్షత్రం, యోగం, కరణం, పక్షం</strong> మరియు{" "}
          <strong>ఆయనాంశం</strong>.
        </Typography>
        <Typography variant="body1" fontSize="1.2rem" lineHeight={1.8}>
          ఈ అంశాలు ఆధారంగా రోజువారీ జ్యోతిష్యం రూపొందించబడుతుంది.
        </Typography>
      </Paper>

      {/* Formulas Section */}
      <Paper sx={{ p: 4, mb: 6 }}>
        <Typography variant="h4" fontWeight="bold" mb={4} gutterBottom>
          <StarIcon sx={{ mr: 1 }} /> 🔢 పంచాంగం కేటాయింపులు
        </Typography>

        <Stack spacing={4}>
          {/* Tithi */}
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                <FormatAlignLeftIcon sx={{ mr: 1 }} /> 1. తిథి (Tithi)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                తిథి, సూర్యుడు మరియు చంద్రుడి మధ్య కోణంపై ఆధారపడి ఉంటుంది. ఇది 12 డిగ్రీల పరిధిలో మారుతుంది.
              </Typography>
              <Paper sx={{ p: 2, backgroundColor: "#f5f5f5", fontFamily: "monospace", borderRadius: 2 }}>
                Tithi = ((చంద్రుడు − సూర్యుడు) mod 360°) / 12° → పూర్ణాంకం + 1
              </Paper>
            </CardContent>
          </Card>

          {/* Paksha */}
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                <FormatAlignLeftIcon sx={{ mr: 1 }} /> 2. పక్షం (Paksha)
              </Typography>
              <Typography component="div" variant="body2" color="text.secondary" mb={2}>
                పంచాంగం లో రెండు పక్షాలు ఉంటాయి:
                <br />
                • <strong>శుక్ల పక్షం</strong> — అమావాస్య తర్వాత పౌర్ణమి వరకు (చంద్రుడు పెరుగుతాడు)
                <br />
                • <strong>కృష్ణ పక్షం</strong> — పౌర్ణమి తర్వాత అమావాస్య వరకు (చంద్రుడు తరుగుతాడు)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                <strong>ఫార్ములా:</strong>
                <br />
                - తిథి 1–15 లో ఉంటే శుక్ల పక్షం, 16–30 లో ఉంటే కృష్ణ పక్షం.
              </Typography>
            </CardContent>
          </Card>

          {/* Nakshatra */}
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                <FormatAlignLeftIcon sx={{ mr: 1 }} /> 3. నక్షత్రం (Nakshatra)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                నక్షత్రం చంద్రుడి స్థానాన్ని ఆధారంగా ఉంటుంది. మొత్తం 27 నక్షత్రాలు ఉన్నాయి.
              </Typography>
              <Paper sx={{ p: 2, backgroundColor: "#f5f5f5", fontFamily: "monospace", borderRadius: 2 }}>
                Nakshatra = (చంద్రుడి నిరయన రేఖాంశం) / 13°20′ → పూర్ణాంకం + 1
              </Paper>
              <Typography component="div" variant="body2" mt={1}>
                <strong>ఉదాహరణ:</strong> చంద్రుడి నిరయన రేఖాంశం 45° అయితే:
                <br />
                <Chip label="Nakshatra = 45/13.33 = 3.375" color="success" size="small" />
                <br />
                → పూర్ణాంకం 3, అంటే 4వ నక్షత్రం (రోహిణి)
              </Typography>
            </CardContent>
          </Card>

          {/* Karana */}
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                <FormatAlignLeftIcon sx={{ mr: 1 }} /> 4. కరణం (Karana)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                ప్రతి తిథిని 2 కరణాలుగా పంచినవి.
              </Typography>
              <Paper sx={{ p: 2, backgroundColor: "#f5f5f5", fontFamily: "monospace", borderRadius: 2 }}>
                అర్ధతిథి = ((చంద్రుడు − సూర్యుడు) mod 360°) / 6°
              </Paper>
              <Typography component="div" variant="body2" mt={1}>
                <strong>ఉదాహరణ:</strong> చంద్రుడి లాంగిట్యూడ్ 45° మరియు సూర్యుడి లాంగిట్యూడ్ 10° ఉంటే:
                <br />
                <Chip label="Karana = (45 - 10) / 6 = 5.83" color="success" size="small" />
                <br />
                → పూర్ణాంకం 5, అంటే 6వ అర్ధతిథి → కరణం: గర (మొదటిది కింస్తుఘ్న, తర్వాత బవ నుంచి విష్టి వరకు 7 కరణాలు మళ్ళీ మళ్ళీ)
              </Typography>
            </CardContent>
          </Card>

          {/* Yoga */}
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                <FormatAlignLeftIcon sx={{ mr: 1 }} /> 5. యోగం (Yoga)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                యోగం, సూర్యుడు మరియు చంద్రుడి కోణాల ఆధారంగా ఉంటుంది.
              </Typography>
              <Paper sx={{ p: 2, backgroundColor: "#f5f5f5", fontFamily: "monospace", borderRadius: 2 }}>
                Yoga = ((చంద్రుడు + సూర్యుడు) mod 360°) / 13°20′ → పూర్ణాంకం + 1
              </Paper>
              <Typography component="div" variant="body2" mt={1}>
                <strong>ఉదాహరణ:</strong> చంద్రుడి లాంగిట్యూడ్ 45° మరియు సూర్యుడి లాంగిట్యూడ్ 10° ఉంటే:
                <br />
                <Chip label="Yoga = (45 + 10) / 13.33 = 4.13" color="success" size="small" />
                <br />
                → పూర్ణాంకం 4, అంటే 5వ యోగం (శోభన)
              </Typography>
            </CardContent>
          </Card>

          {/* Ayanamsa */}
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                <FormatAlignLeftIcon sx={{ mr: 1 }} /> 6. ఆయనంశం (Ayanamsa)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                భూమి అక్షం నెమ్మదిగా తిరగడం వల్ల సాయన (పాశ్చాత్య) రేఖాంశానికీ, నిరయన (భారతీయ) రేఖాంశానికీ ఉన్న తేడా. పై లెక్కలన్నీ నిరయన రేఖాంశాలతోనే: నిరయన = సాయన − అయనాంశ.
              </Typography>
              <Paper sx={{ p: 2, backgroundColor: "#f5f5f5", fontFamily: "monospace", borderRadius: 2 }}>
                లాహిరి అయనాంశ (2026) ≈ 24° 13′ · ఏటా సుమారు 50″ పెరుగుతుంది
              </Paper>
            </CardContent>
          </Card>
        </Stack>
      </Paper>

      {/* Example Panchang Data */}
      <Paper sx={{ p: 4, mb: 6 }}>
        <Typography variant="h4" fontWeight="bold" mb={4} gutterBottom>
          📅 2026 పంచాంగం ఉదాహరణలు (ఈ app engine లెక్కించినవి, హైదరాబాద్)
        </Typography>

        <LiveExamples />
      </Paper>

      
    </Container>
  );
};

export default PanchangExplanationPage;
