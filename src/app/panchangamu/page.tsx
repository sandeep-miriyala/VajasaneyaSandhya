"use client";

import { useEffect, useState } from "react";
import { usePanchang } from "@/components/usePanchang";
import PanchangList from "@/components/PanchangList";

import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  CircularProgress,
} from "@mui/material";

export default function PanchangamuPage() {
  /* ---------------- Mount Guard ---------------- */
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  /* ---------------- Date State ---------------- */
  const [selectedDate, setSelectedDate] = useState(new Date());

  const { panchangData, loading, error, refetch } =
    usePanchang(selectedDate);

  /* ---------------- SSR SAFE ---------------- */
  if (!mounted) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h4" gutterBottom>
            📅 పంచాంగము
          </Typography>

          <Box sx={{ mt: 6 }}>
            <CircularProgress />
            <Typography sx={{ mt: 2 }}>
              పంచాంగం సిద్ధమవుతోంది...
            </Typography>
          </Box>
        </Paper>
      </Container>
    );
  }

  /* ---------------- CLIENT RENDER ---------------- */
  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        {/* Title */}
        <Typography
          variant="h4"
          align="center"
          gutterBottom
          sx={{ fontWeight: "bold" }}
        >
          📅 పంచాంగము
        </Typography>

        {/* Loading */}
        {loading && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              py: 6,
            }}
          >
            <CircularProgress />
            <Typography sx={{ mt: 2 }}>
              పంచాంగం లెక్కించబడుతోంది...
            </Typography>
          </Box>
        )}

        {/* Error */}
        {error && (
          <Box
            sx={{
              textAlign: "center",
              border: "1px solid var(--border-color)",
              borderRadius: 2,
              p: 3,
              my: 3,
            }}
          >
            <Typography variant="h6" color="error" gutterBottom>
              ❌ పంచాంగం లోడ్ కాలేదు
            </Typography>

            <Typography sx={{ mb: 2 }}>{error}</Typography>

            <Button
              variant="contained"
              color="error"
              onClick={refetch}
            >
              మళ్లీ ప్రయత్నించండి
            </Button>
          </Box>
        )}

        {/* Panchang */}
        {!loading && !error && panchangData && (
          <PanchangList
            panchangData={panchangData}
            onDateChange={setSelectedDate}
            currentDate={selectedDate}
          />
        )}
      </Paper>
    </Container>
  );
}
