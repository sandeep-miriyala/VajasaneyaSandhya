"use client";

import React from "react";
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

const PanchangExplanationPage = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Header */}
      <Paper elevation={3} sx={{ p: 4, mb: 6, textAlign: "center", position: "relative" }}>
        <Link href="/panchangamu" style={{ position: "absolute", left: 16, top: 16 }}>
          <ArrowBackIcon color="primary" />
        </Link>

        <Typography variant="h3" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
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
                Tithi = (చంద్రుడి లాంగిట్యూడ్ - సూర్యుడి లాంగిట్యూడ్) / 12°
              </Paper>
            </CardContent>
          </Card>

          {/* Paksha */}
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                <FormatAlignLeftIcon sx={{ mr: 1 }} /> 2. పక్షం (Paksha)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                పంచాంగం లో రెండు పక్షాలు ఉంటాయి:
                <br />
                - **శుక్ల పక్షం** (Waxing Phase, Full Moon)
                <br />
                - **కృష్ణ పక్షం** (Waning Phase, New Moon)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                **ఫార్ములా**: 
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
                Nakshatra = (చంద్రుడి లాంగిట్యూడ్) / 13.33°
              </Paper>
              <Typography variant="body2" mt={1}>
                <strong>ఉదాహరణ:</strong> 2026 మార్చి 19 తేదీ కోసం చంద్రుడి లాంగిట్యూడ్ 45° అయితే:
                <br />
                <Chip label="Nakshatra = 45/13.33 = 3.375" color="success" size="small" />
                <br />
                → 3వ నక్షత్రం (Rohini)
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
                Karana = (చంద్రుడి లాంగిట్యూడ్ - సూర్యుడి లాంగిట్యూడ్) / 6°
              </Paper>
              <Typography variant="body2" mt={1}>
                <strong>ఉదాహరణ:</strong> చంద్రుడి లాంగిట్యూడ్ 45° మరియు సూర్యుడి లాంగిట్యూడ్ 10° ఉంటే:
                <br />
                <Chip label="Karana = (45 - 10) / 6 = 5.83" color="success" size="small" />
                <br />
                → 5వ కరణం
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
                Yoga = (చంద్రుడి లాంగిట్యూడ్ + సూర్యుడి లాంగిట్యూడ్) / 13.33°
              </Paper>
              <Typography variant="body2" mt={1}>
                <strong>ఉదాహరణ:</strong> చంద్రుడి లాంగిట్యూడ్ 45° మరియు సూర్యుడి లాంగిట్యూడ్ 10° ఉంటే:
                <br />
                <Chip label="Yoga = (45 + 10) / 13.33 = 4.13" color="success" size="small" />
                <br />
                → 4వ యోగం (Rohini)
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
                Ayanamsa roughly equals 23° 56'.
              </Typography>
              <Paper sx={{ p: 2, backgroundColor: "#f5f5f5", fontFamily: "monospace", borderRadius: 2 }}>
                Ayanamsa = ~23° 56’
              </Paper>
            </CardContent>
          </Card>
        </Stack>
      </Paper>

      {/* Example Panchang Data */}
      <Paper sx={{ p: 4, mb: 6 }}>
        <Typography variant="h4" fontWeight="bold" mb={4} gutterBottom>
          📅 2026 పంచాంగం ఉదాహరణలు
        </Typography>

        <Stack spacing={3}>
          <Typography variant="h6" fontWeight="bold">1. 2026 మార్చి 19:</Typography>
          <Typography variant="body1">తిథి: 12 (శుక్ల పక్షం)</Typography>
          <Typography variant="body1">నక్షత్రం: Rohini</Typography>
          <Typography variant="body1">కరణం: 5వ కరణం</Typography>
          <Typography variant="body1">యోగం: Rohini</Typography>
          <Typography variant="body1">సూర్యోదయం: ఉదయం 6:00</Typography>
          <Typography variant="body1">సూర్యాస్తమయం: సాయంత్రం 6:00</Typography>

          <Typography variant="h6" fontWeight="bold">2. 2026 మార్చి 20:</Typography>
          <Typography variant="body1">తిథి: 13 (శుక్ల పక్షం)</Typography>
          <Typography variant="body1">నక్షత్రం: Mrigashira</Typography>
          <Typography variant="body1">కరణం: 1వ కరణం</Typography>
          <Typography variant="body1">యోగం: Siddha</Typography>
          <Typography variant="body1">సూర్యోదయం: ఉదయం 6:01</Typography>
          <Typography variant="body1">సూర్యాస్తమయం: సాయంత్రం 6:01</Typography>

          <Typography variant="h6" fontWeight="bold">3. 2026 ఏప్రిల్ 19:</Typography>
          <Typography variant="body1">తిథి: 30 (కృష్ణ పక్షం)</Typography>
          <Typography variant="body1">నక్షత్రం: Revatī</Typography>
          <Typography variant="body1">కరణం: 10వ కరణం</Typography>
          <Typography variant="body1">యోగం: Siddha</Typography>
          <Typography variant="body1">సూర్యోదయం: ఉదయం 6:10</Typography>
          <Typography variant="body1">సూర్యాస్తమయం: సాయంత్రం 6:10</Typography>
        </Stack>
      </Paper>

      
    </Container>
  );
};

export default PanchangExplanationPage;
