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
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import StarIcon from "@mui/icons-material/Star";
import FormatAlignLeftIcon from "@mui/icons-material/FormatAlignLeft";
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

          {/* Nakshatra */}
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                <FormatAlignLeftIcon sx={{ mr: 1 }} /> 2. నక్షత్రం (Nakshatra)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                మొత్తం 27 నక్షత్రాలు ఉన్నాయి.
              </Typography>
              <Paper sx={{ p: 2, backgroundColor: "#f5f5f5", fontFamily: "monospace", borderRadius: 2 }}>
                Nakshatra = (చంద్రుడి లాంగిట్యూడ్) / 13.33°
              </Paper>
              <Typography variant="body2" mt={1}>
                <strong>ఉదా:</strong> చంద్రుడి లాంగిట్యూడ్ 45° → 45/13.33 = 3.375 →{" "}
                <Chip label="రోహిణి" color="success" size="small" />
              </Typography>
            </CardContent>
          </Card>
        </Stack>
      </Paper>

      {/* CTA */}
      <Paper sx={{ p: 4, mt: 8, textAlign: "center", backgroundColor: "#fff3e0" }}>
        <Typography variant="h5" fontWeight="bold" mb={3}>
          🚀 పంచాంగం లెక్కించడానికి
        </Typography>
        <Link href="/panchangamu">
          <Button variant="contained" size="large" sx={{ px: 6, fontSize: "1.1rem" }}>
            📅 ఈ రోజు పంచాంగం చూడండి
          </Button>
        </Link>
      </Paper>
    </Container>
  );
};

export default PanchangExplanationPage;
