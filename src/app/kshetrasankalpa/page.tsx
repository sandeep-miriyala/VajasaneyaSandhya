"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Button,
  TextField,
  Stack,
  Divider,
  Chip,
  Tabs,
  Tab,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import MyLocationRoundedIcon from "@mui/icons-material/MyLocationRounded";
import EditLocationAltRoundedIcon from "@mui/icons-material/EditLocationAltRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import PlaceRoundedIcon from "@mui/icons-material/PlaceRounded";
import PublicRoundedIcon from "@mui/icons-material/PublicRounded";
import TempleHinduRoundedIcon from "@mui/icons-material/TempleHinduRounded";

import { usePanchangaAgent } from "@/lib/agents/usePanchangaAgent";
import { detectRegionByCoordinates, DvipaEntry } from "@/lib/sankalpa/dvipaMapping";
import { buildSankalpaText, extractPanchangamSummary } from "@/lib/sankalpa/buildSankalpaText";
import { FAMOUS_PLACES, DEFAULT_FAMOUS_PLACE_ID } from "@/lib/sankalpa/famousPlaces";
import KshetraSankalpa from "@/components/KshetraSankalpa";

const TEAL = "#164E43";
const TEAL_SOFT = "#2D6A5A";
const GOLD = "#A66A2C";
const CREAM = "#F7F3EA";
const CREAM_CARD = "#FFFDF8";
const BORDER = "#D9C8A3";

interface Location {
  latitude: number;
  longitude: number;
  timezone: string;
  placeName?: string;
}

const LOCATION_STORAGE_KEY = "sankalpam_location_v1";

function detectBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "Asia/Kolkata";
  }
}

/* =========================================================
   Shared display block — used identically by both tabs.
========================================================= */
function SankalpaResultView({
  location,
  region,
  agentStatus,
  agent,
}: {
  location: Location;
  region: DvipaEntry;
  agentStatus: string | undefined;
  agent: unknown;
}) {
  const [copied, setCopied] = useState(false);

  if (agentStatus === "loading" || agentStatus === undefined) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress size={28} sx={{ color: TEAL }} />
      </Box>
    );
  }

  if (agentStatus === "error") {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        పంచాంగం లోడ్ చేయడంలో సమస్య వచ్చింది. దయచేసి కొద్దిసేపు తర్వాత మళ్ళీ ప్రయత్నించండి.
      </Alert>
    );
  }

  const summary = extractPanchangamSummary(agent);
  const sankalpaText = buildSankalpaText(agent, region);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sankalpaText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable — non-critical
    }
  };

  const chips: [string, string | undefined][] = [
    ["వారం", summary.vara],
    ["పక్షం", summary.paksha],
    ["తిథి", summary.tithi],
    ["నక్షత్రం", summary.nakshatra],
  ];

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 2.5, flexWrap: "wrap" }}>
        <Chip
          icon={<PlaceRoundedIcon sx={{ fontSize: 16 }} />}
          label={location.placeName || `${location.latitude.toFixed(2)}, ${location.longitude.toFixed(2)}`}
          sx={{ bgcolor: `${TEAL}12`, color: TEAL, fontWeight: 700 }}
        />
        <Chip
          icon={<PublicRoundedIcon sx={{ fontSize: 16 }} />}
          label={region.region}
          sx={{ bgcolor: `${GOLD}14`, color: GOLD, fontWeight: 700 }}
        />
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 1.5, mb: 2.5 }}>
        {chips
          .filter(([, v]) => Boolean(v))
          .map(([label, value]) => (
            <Box
              key={label}
              sx={{ bgcolor: CREAM_CARD, border: `1px solid ${BORDER}`, borderRadius: "12px", px: 2, py: 1.25 }}
            >
              <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>{label}</Typography>
              <Typography sx={{ fontWeight: 700, color: TEAL }}>{value}</Typography>
            </Box>
          ))}
      </Box>

      <Box sx={{ bgcolor: CREAM_CARD, border: `1.5px solid ${BORDER}`, borderRadius: "16px", p: { xs: 2.5, sm: 3.5 } }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
          <Typography sx={{ fontWeight: 700, color: GOLD, fontSize: "0.85rem" }}>సంకల్ప వాక్యం</Typography>
          <Button
            size="small"
            startIcon={<ContentCopyRoundedIcon sx={{ fontSize: 15 }} />}
            onClick={handleCopy}
            sx={{ textTransform: "none", fontSize: "0.78rem" }}
          >
            {copied ? "కాపీ అయ్యింది!" : "కాపీ చేయండి"}
          </Button>
        </Box>
        <Typography sx={{ fontSize: "1rem", lineHeight: 2.1, color: "text.primary" }}>{sankalpaText}</Typography>
      </Box>
    </>
  );
}

/* =========================================================
   TAB 1 — Dynamic (geolocation-based)
========================================================= */
function DynamicSankalpaTab() {
  const [location, setLocation] = useState<Location | null>(null);
  const [locStatus, setLocStatus] = useState<"idle" | "loading" | "granted" | "denied">("idle");
  const [manualMode, setManualMode] = useState(false);
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [manualPlace, setManualPlace] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCATION_STORAGE_KEY);
      if (saved) {
        setLocation(JSON.parse(saved) as Location);
        setLocStatus("granted");
      }
    } catch {
      // ignore corrupt storage
    }
  }, []);

  const requestGeolocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocStatus("denied");
      return;
    }
    setLocStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: Location = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          timezone: detectBrowserTimezone(),
        };
        setLocation(loc);
        setLocStatus("granted");
        try {
          localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
        } catch {
          // ignore
        }
      },
      () => setLocStatus("denied")
    );
  }, []);

  const handleManualSubmit = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);

    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      setManualError("సరైన అక్షాంశం (latitude) ఇవ్వండి, -90 నుండి 90 మధ్య.");
      return;
    }
    if (Number.isNaN(lng) || lng < -180 || lng > 180) {
      setManualError("సరైన రేఖాంశం (longitude) ఇవ్వండి, -180 నుండి 180 మధ్య.");
      return;
    }

    setManualError(null);
    const loc: Location = {
      latitude: lat,
      longitude: lng,
      timezone: detectBrowserTimezone(),
      placeName: manualPlace.trim() || undefined,
    };
    setLocation(loc);
    setLocStatus("granted");
    setManualMode(false);
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
    } catch {
      // ignore
    }
  };

  const changeLocation = () => {
    setLocation(null);
    setLocStatus("idle");
    try {
      localStorage.removeItem(LOCATION_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  // ASSUMPTION: usePanchangaAgent(location) — adjust once real signature confirmed.
  const agent = usePanchangaAgent(
    location ? { lat: location.latitude, lng: location.longitude, city: location.placeName } : null
  );
  const agentStatus = (agent as { status?: string } | undefined)?.status;
  const region = location ? detectRegionByCoordinates(location.latitude, location.longitude) : null;

  return (
    <Box>
      {!location && locStatus !== "loading" && (
        <Box sx={{ bgcolor: CREAM_CARD, border: `1.5px solid ${BORDER}`, borderRadius: "16px", p: { xs: 3, sm: 4 }, textAlign: "center" }}>
          <Typography sx={{ fontSize: "0.95rem", color: "text.secondary", mb: 3 }}>
            సంకల్పం రూపొందించడానికి మీ లొకేషన్ అవసరం.
          </Typography>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center">
            <Button
              variant="contained"
              startIcon={<MyLocationRoundedIcon />}
              onClick={requestGeolocation}
              sx={{ textTransform: "none", fontWeight: 700, bgcolor: TEAL, "&:hover": { bgcolor: TEAL_SOFT } }}
            >
              నా లొకేషన్ ఉపయోగించండి
            </Button>
            <Button
              variant="outlined"
              startIcon={<EditLocationAltRoundedIcon />}
              onClick={() => setManualMode(true)}
              sx={{ textTransform: "none", fontWeight: 700, borderColor: GOLD, color: GOLD }}
            >
              లొకేషన్ మాన్యువల్‌గా ఇవ్వండి
            </Button>
          </Stack>

          {locStatus === "denied" && (
            <Alert severity="warning" sx={{ mt: 2.5, textAlign: "left" }}>
              లొకేషన్ అనుమతి లభించలేదు. దయచేసి మాన్యువల్‌గా ఇవ్వండి, లేదా బ్రౌజర్ సెట్టింగ్‌లలో లొకేషన్
              అనుమతించండి.
            </Alert>
          )}

          {manualMode && (
            <Box sx={{ mt: 3, textAlign: "left" }}>
              <Divider sx={{ mb: 2.5 }} />
              <Stack spacing={2}>
                <TextField
                  label="ఊరు పేరు (ఐచ్ఛికం)"
                  size="small"
                  value={manualPlace}
                  onChange={(e) => setManualPlace(e.target.value)}
                  placeholder="ఉదా: San Jose, CA"
                />
                <Stack direction="row" spacing={2}>
                  <TextField
                    label="అక్షాంశం (Latitude)"
                    size="small"
                    value={manualLat}
                    onChange={(e) => setManualLat(e.target.value)}
                    placeholder="17.1167"
                    fullWidth
                  />
                  <TextField
                    label="రేఖాంశం (Longitude)"
                    size="small"
                    value={manualLng}
                    onChange={(e) => setManualLng(e.target.value)}
                    placeholder="82.2667"
                    fullWidth
                  />
                </Stack>

                {manualError && <Alert severity="error">{manualError}</Alert>}

                <Stack direction="row" spacing={1.5}>
                  <Button variant="contained" onClick={handleManualSubmit} sx={{ textTransform: "none", fontWeight: 700, bgcolor: TEAL }}>
                    నిర్ధారించండి
                  </Button>
                  <Button variant="text" onClick={() => setManualMode(false)} sx={{ textTransform: "none" }}>
                    రద్దు చేయండి
                  </Button>
                </Stack>
              </Stack>
            </Box>
          )}
        </Box>
      )}

      {locStatus === "loading" && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress sx={{ color: TEAL }} />
        </Box>
      )}

      {location && region && (
        <>
          <Box sx={{ textAlign: "right", mb: 1 }}>
            <Button size="small" onClick={changeLocation} sx={{ textTransform: "none", fontSize: "0.78rem" }}>
              లొకేషన్ మార్చండి
            </Button>
          </Box>
          <SankalpaResultView location={location} region={region} agentStatus={agentStatus} agent={agent} />
        </>
      )}
    </Box>
  );
}

/* =========================================================
   TAB 2 — Standard (pick from a short list of famous places)
========================================================= */
function StandardSankalpaTab() {
  const [selectedId, setSelectedId] = useState(DEFAULT_FAMOUS_PLACE_ID);
  const place = FAMOUS_PLACES.find((p) => p.id === selectedId) ?? FAMOUS_PLACES[0];

  const location: Location = {
    latitude: place.latitude,
    longitude: place.longitude,
    timezone: place.timezone,
    placeName: place.name,
  };

  // ASSUMPTION: usePanchangaAgent(location) — same signature as dynamic tab.
  const agent = usePanchangaAgent({ lat: location.latitude, lng: location.longitude, city: location.placeName });
  const agentStatus = (agent as { status?: string } | undefined)?.status;
  const region = detectRegionByCoordinates(location.latitude, location.longitude);

  return (
    <Box>
      <Typography sx={{ fontSize: "0.9rem", color: "text.secondary", textAlign: "center", mb: 2 }}>
        ఒక ప్రసిద్ధ క్షేత్రాన్ని ఎంచుకోండి — లొకేషన్ అనుమతి అవసరం లేదు.
      </Typography>

      <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
        <ToggleButtonGroup
          value={selectedId}
          exclusive
          onChange={(_, val) => val && setSelectedId(val)}
          sx={{
            bgcolor: CREAM_CARD,
            border: `1px solid ${BORDER}`,
            borderRadius: "999px",
            p: 0.5,
            "& .MuiToggleButton-root": {
              textTransform: "none",
              fontWeight: 700,
              border: "none",
              borderRadius: "999px !important",
              px: 2.25,
              "&.Mui-selected": { bgcolor: TEAL, color: "#fff", "&:hover": { bgcolor: TEAL_SOFT } },
            },
          }}
        >
          {FAMOUS_PLACES.map((p) => (
            <ToggleButton key={p.id} value={p.id}>
              {p.name}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      <SankalpaResultView location={location} region={region} agentStatus={agentStatus} agent={agent} />
    </Box>
  );
}

/* =========================================================
   Page — Tabs wrapper
========================================================= */
export default function SankalpamPage() {
  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const tabGuide = [
    {
      title: "డైనమిక్ సంకల్పం ఎలా వాడాలి?",
      steps: "1. ‘నా లొకేషన్ ఉపయోగించండి’ నొక్కండి.  2. అనుమతి ఇవ్వండి.  3. మీ ప్రదేశానికి సరిపోయే సంకల్పాన్ని కాపీ చేయండి.",
    },
    {
      title: "సాధారణ సంకల్పం ఎలా వాడాలి?",
      steps: "1. ప్రసిద్ధ క్షేత్రాన్ని ఎంచుకోండి.  2. ఆ క్షేత్రానికి సంబంధించిన సంకల్పాన్ని చదవండి.  3. ‘కాపీ చేయండి’ నొక్కి ఉపయోగించండి.",
    },
    {
      title: "క్షేత్ర సంకల్పం ఎలా వాడాలి?",
      steps: "1. క్షేత్రాన్ని శోధించండి లేదా జాబితా నుంచి ఎంచుకోండి.  2. సంకల్ప పాఠాన్ని చదవండి.  3. పంచుకోండి బటన్‌తో పాఠాన్ని పంపండి.",
    },
  ][tab];

  return (
    <Box sx={{ bgcolor: CREAM, minHeight: "100vh", py: { xs: 4, sm: 6 }, px: { xs: 2, sm: 3 } }}>
      {!mounted ? (
        <Box
          aria-busy="true"
          sx={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <CircularProgress aria-label="లోడ్ అవుతోంది" sx={{ color: TEAL }} />
        </Box>
      ) : (
      <Box sx={{ maxWidth: 680, mx: "auto" }}>
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Typography sx={{ fontWeight: 800, color: TEAL, fontSize: { xs: "1.5rem", sm: "1.8rem" }, mb: 1 }}>
            సంకల్పం
          </Typography>
          <Typography sx={{ fontSize: "0.95rem", color: "text.secondary", lineHeight: 1.7 }}>
            మీ లొకేషన్ ఆధారంగా సరైన ద్వీపము, తిథి, నక్షత్రంతో సంకల్ప వాక్యం
          </Typography>
        </Box>

        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="fullWidth"
          sx={{
            mb: 3,
            bgcolor: CREAM_CARD,
            borderRadius: "12px",
            border: `1px solid ${BORDER}`,
            minHeight: 48,
            overflowX: "auto",
            "& .MuiTab-root": { textTransform: "none", fontWeight: 700, minHeight: 48 },
            "& .Mui-selected": { color: `${TEAL} !important` },
            "& .MuiTabs-indicator": { backgroundColor: TEAL },
          }}
        >
          <Tab icon={<MyLocationRoundedIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="డైనమిక్" />
          <Tab icon={<TempleHinduRoundedIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="సాధారణ" />
          <Tab icon={<PlaceRoundedIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="క్షేత్రాలు" />
        </Tabs>

        <Box
          role="note"
          sx={{
            mb: 3,
            px: { xs: 2, sm: 2.5 },
            py: 1.5,
            borderLeft: `4px solid ${GOLD}`,
            borderRadius: "0 10px 10px 0",
            bgcolor: `${GOLD}0D`,
          }}
        >
          <Typography sx={{ color: TEAL, fontWeight: 800, fontSize: "0.9rem", mb: 0.35 }}>
            {tabGuide.title}
          </Typography>
          <Typography sx={{ color: "text.secondary", fontSize: "0.82rem", lineHeight: 1.7 }}>
            {tabGuide.steps}
          </Typography>
        </Box>

        {tab === 0 && <DynamicSankalpaTab />}
        {tab === 1 && <StandardSankalpaTab />}
        {tab === 2 && <KshetraSankalpa />}
      </Box>
      )}
    </Box>
  );
}