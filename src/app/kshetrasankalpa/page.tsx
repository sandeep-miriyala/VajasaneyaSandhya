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
} from "@yuktishaalaa/yuktai/ui";
import { MyLocationRounded as MyLocationRoundedIcon } from "../../lib/yuktai-icons";
import { EditLocationAltRounded as EditLocationAltRoundedIcon } from "../../lib/yuktai-icons";
import { ContentCopyRounded as ContentCopyRoundedIcon } from "../../lib/yuktai-icons";
import { PlaceRounded as PlaceRoundedIcon } from "../../lib/yuktai-icons";
import { PublicRounded as PublicRoundedIcon } from "../../lib/yuktai-icons";
import { TempleHinduRounded as TempleHinduRoundedIcon } from "../../lib/yuktai-icons";
import { HelpOutlineRounded as HelpOutlineRoundedIcon } from "../../lib/yuktai-icons";
import { InfoRounded as InfoRoundedIcon } from "../../lib/yuktai-icons";

import { usePanchangaAgent } from "@/lib/agents/usePanchangaAgent";
import { detectRegionByCoordinates, DvipaEntry } from "@/lib/sankalpa/dvipaMapping";
import { buildSankalpaText, extractPanchangamSummary } from "@/lib/sankalpa/buildSankalpaText";
import { FAMOUS_PLACES, DEFAULT_FAMOUS_PLACE_ID } from "@/lib/sankalpa/famousPlaces";
import KshetraSankalpa from "@/components/KshetraSankalpa";

const TEAL = "var(--nav-bg)";
// గమనిక: TEAL_SOFT ఇక్కడ బటన్ hover *నేపథ్యం* (bgcolor) గా వాడతారు, తెలుపు అక్షరంతో పాటు.
// `var(--link-hover)` dark mode లో ప్రకాశవంతమైన బంగారు accent టోకెన్ (#f6d580) — bg గా వాడితే
// hover అయినప్పుడు తెలుపు అక్షరం దాదాపు కనిపించకుండా పోతుంది. `var(--nav-border)` కు మార్చాం —
// రెండు మోడ్‌లలోనూ ముదురు chrome టోకెన్, తెలుపు అక్షరంతో సురక్షితం.
const TEAL_SOFT = "var(--nav-border)";
const GOLD = "var(--focus-ring)";
const CREAM = "var(--bg-main)";
const CREAM_CARD = "var(--card-bg)";
const BORDER = "var(--border-color)";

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
   Sankalpa Result View (Large print for seniors)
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
        <CircularProgress size={32} sx={{ color: TEAL }} />
      </Box>
    );
  }

  if (agentStatus === "error") {
    return (
      <Alert severity="error" sx={{ mb: 2, fontSize: "1rem" }}>
        పంచాంగం వివరాలు లోడ్ అవ్వలేదు. కొద్దిసేపు ఆగి మళ్లీ చూడండి.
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
      // clipboard fail safe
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
          icon={<PlaceRoundedIcon sx={{ fontSize: 18 }} />}
          label={location.placeName || `${location.latitude.toFixed(2)}, ${location.longitude.toFixed(2)}`}
          sx={{ bgcolor: "color-mix(in srgb, var(--nav-bg) 7%, transparent)", color: TEAL, fontWeight: 700, fontSize: "0.9rem", py: 2 }}
        />
        <Chip
          icon={<PublicRoundedIcon sx={{ fontSize: 18 }} />}
          label={region.region}
          sx={{ bgcolor: "color-mix(in srgb, var(--focus-ring) 8%, transparent)", color: GOLD, fontWeight: 700, fontSize: "0.9rem", py: 2 }}
        />
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 1.5, mb: 2.5 }}>
        {chips
          .filter(([, v]) => Boolean(v))
          .map(([label, value]) => (
            <Box
              key={label}
              sx={{ bgcolor: CREAM_CARD, border: `1.5px solid ${BORDER}`, borderRadius: "12px", px: 2, py: 1.5, textAlign: "center" }}
            >
              <Typography sx={{ fontSize: "0.85rem", color: "text.secondary" }}>{label}</Typography>
              <Typography sx={{ fontWeight: 800, color: TEAL, fontSize: "1.05rem" }}>{value}</Typography>
            </Box>
          ))}
      </Box>

      <Box sx={{ bgcolor: CREAM_CARD, border: `2px solid ${BORDER}`, borderRadius: "16px", p: { xs: 2.5, sm: 3.5 } }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Typography sx={{ fontWeight: 800, color: GOLD, fontSize: "1rem" }}>సంకల్ప వాక్యం (పఠించండి)</Typography>
          <Button
            size="medium"
            variant="outlined"
            startIcon={<ContentCopyRoundedIcon />}
            onClick={handleCopy}
            sx={{ textTransform: "none", fontWeight: 700, fontSize: "0.85rem", borderColor: TEAL, color: TEAL }}
          >
            {copied ? "కాపీ అయ్యింది!" : "కాపీ చేయండి"}
          </Button>
        </Box>
        <Typography sx={{ fontSize: "1.15rem", lineHeight: 2.2, color: "text.primary", fontWeight: 500 }}>
          {sankalpaText}
        </Typography>
      </Box>
    </>
  );
}

/* =========================================================
   TAB 1 — Dynamic (మీ ఊరి సంకల్పం)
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
      // ignore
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
        } catch {}
      },
      () => setLocStatus("denied")
    );
  }, []);

  const handleManualSubmit = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);

    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      setManualError("సరైన అక్షాంశం (Latitude) ఇవ్వండి.");
      return;
    }
    if (Number.isNaN(lng) || lng < -180 || lng > 180) {
      setManualError("సరైన రేఖాంశం (Longitude) ఇవ్వండి.");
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
    } catch {}
  };

  const changeLocation = () => {
    setLocation(null);
    setLocStatus("idle");
    try {
      localStorage.removeItem(LOCATION_STORAGE_KEY);
    } catch {}
  };

  const agent = usePanchangaAgent(
    location ? { lat: location.latitude, lng: location.longitude, city: location.placeName } : null
  );
  const agentStatus = (agent as { status?: string } | undefined)?.status;
  const region = location ? detectRegionByCoordinates(location.latitude, location.longitude) : null;

  return (
    <Box>
      {/* Inline guide for seniors */}
      <Box sx={{ bgcolor: `${TEAL}0F`, border: `1.5px solid ${TEAL}`, borderRadius: "12px", p: 2, mb: 3 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
          <HelpOutlineRoundedIcon sx={{ color: TEAL }} />
          <Typography sx={{ fontWeight: 800, color: TEAL, fontSize: "1rem" }}>
            ఇది ఎలా ఉపయోగించాలి?
          </Typography>
        </Stack>
        <Typography sx={{ fontSize: "0.92rem", color: "text.primary", lineHeight: 1.7 }}>
          1. కింద ఉన్న <b>"నా ప్రదేశం ఉపయోగించండి"</b> పచ్చ బటన్ నొక్కండి.<br />
          2. ఫోన్ స్క్రీన్‌పై 'Allow' లేదా 'సమ్మతమే' అని అడిగితే ఓకే చేయండి.<br />
          3. మీ ఊరికి సరిపోయే సంకల్పం మరియు తిథి, నక్షత్రాలు ఇక్కడే కనిపిస్తాయి.
        </Typography>
      </Box>

      {!location && locStatus !== "loading" && (
        <Box sx={{ bgcolor: CREAM_CARD, border: `1.5px solid ${BORDER}`, borderRadius: "16px", p: { xs: 3, sm: 4 }, textAlign: "center" }}>
          <Typography sx={{ fontSize: "1rem", fontWeight: 600, color: "text.secondary", mb: 3 }}>
            మీరు ఉన్న చోటును బట్టి సంకల్పం సిద్ధం చేయడానికి కింద నొక్కండి:
          </Typography>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="center">
            <Button
              variant="contained"
              size="large"
              startIcon={<MyLocationRoundedIcon />}
              onClick={requestGeolocation}
              sx={{ textTransform: "none", fontWeight: 800, fontSize: "1rem", py: 1.5, bgcolor: TEAL, "&:hover": { bgcolor: TEAL_SOFT } }}
            >
              నా ప్రదేశం ఉపయోగించండి
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<EditLocationAltRoundedIcon />}
              onClick={() => setManualMode(true)}
              sx={{ textTransform: "none", fontWeight: 700, borderColor: GOLD, color: GOLD }}
            >
              ఊరి పేరు టైప్ చేస్తారా?
            </Button>
          </Stack>

          {locStatus === "denied" && (
            <Alert severity="warning" sx={{ mt: 3, textAlign: "left", fontSize: "0.95rem" }}>
              ఫోన్ లొకేషన్ వివరాలు లభించలేదు. దయచేసి పక్కన ఉన్న "ఊరి పేరు టైప్ చేస్తారా?" బటన్ నొక్కి వివరాలు ఇవ్వండి.
            </Alert>
          )}

          {manualMode && (
            <Box sx={{ mt: 3, textAlign: "left" }}>
              <Divider sx={{ mb: 2.5 }} />
              <Stack spacing={2}>
                <TextField
                  label="మీ ఊరి పేరు"
                  size="medium"
                  value={manualPlace}
                  onChange={(e) => setManualPlace(e.target.value)}
                  placeholder="ఉదా: తెనాలి, విజయవాడ..."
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
                    సంకల్పం చూడండి
                  </Button>
                  <Button variant="text" onClick={() => setManualMode(false)} sx={{ textTransform: "none" }}>
                    వద్దు
                  </Button>
                </Stack>
              </Stack>
            </Box>
          )}
        </Box>
      )}

      {locStatus === "loading" && (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 6 }}>
          <CircularProgress sx={{ color: TEAL, mb: 2 }} />
          <Typography sx={{ fontWeight: 600, color: TEAL }}>మీ ఊరి వివరాలు సేకరిస్తున్నాము...</Typography>
        </Box>
      )}

      {location && region && (
        <>
          <Box sx={{ textAlign: "right", mb: 1.5 }}>
            <Button size="small" variant="outlined" onClick={changeLocation} sx={{ textTransform: "none", fontSize: "0.85rem", borderColor: BORDER }}>
              వేరే ఊరు మార్చండి
            </Button>
          </Box>
          <SankalpaResultView location={location} region={region} agentStatus={agentStatus} agent={agent} />
        </>
      )}
    </Box>
  );
}

/* =========================================================
   TAB 2 — Standard (పుణ్యక్షేత్రాలు)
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

  const agent = usePanchangaAgent({ lat: location.latitude, lng: location.longitude, city: location.placeName });
  const agentStatus = (agent as { status?: string } | undefined)?.status;
  const region = detectRegionByCoordinates(location.latitude, location.longitude);

  return (
    <Box>
      {/* Inline guide for seniors */}
      <Box sx={{ bgcolor: "color-mix(in srgb, var(--focus-ring) 7%, transparent)", border: `1.5px solid ${GOLD}`, borderRadius: "12px", p: 2, mb: 3 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
          <HelpOutlineRoundedIcon sx={{ color: GOLD }} />
          <Typography sx={{ fontWeight: 800, color: GOLD, fontSize: "1rem" }}>
            ఇది ఎలా ఉపయోగించాలి?
          </Typography>
        </Stack>
        <Typography sx={{ fontSize: "0.92rem", color: "text.primary", lineHeight: 1.7 }}>
          1. కింద ఉన్న పుణ్యక్షేత్రాల పేర్లలో ఒకదాన్ని ఎంచుకోండి (నొక్కండి).<br />
          2. ఆ క్షేత్రానికి సంబంధించిన సంకల్పం వెంటనే కింద కనిపిస్తుంది.
        </Typography>
      </Box>

      <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
        <ToggleButtonGroup
          value={selectedId}
          exclusive
          onChange={(_, val) => val && setSelectedId(val)}
          sx={{
            bgcolor: CREAM_CARD,
            border: `1.5px solid ${BORDER}`,
            borderRadius: "16px",
            p: 0.8,
            flexWrap: "wrap",
            gap: 1,
            justifyContent: "center",
            "& .MuiToggleButton-root": {
              textTransform: "none",
              fontWeight: 800,
              fontSize: "0.95rem",
              border: `1px solid ${BORDER} !important`,
              borderRadius: "10px !important",
              px: 2.5,
              py: 1,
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
   TAB 3 — Kshetra Guide Box Wrapper
========================================================= */
function KshetraSankalpaTabWrapper() {
  return (
    <Box>
      <Box sx={{ bgcolor: `${TEAL}0F`, border: `1.5px solid ${TEAL}`, borderRadius: "12px", p: 2, mb: 3 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
          <HelpOutlineRoundedIcon sx={{ color: TEAL }} />
          <Typography sx={{ fontWeight: 800, color: TEAL, fontSize: "1rem" }}>
            ఇది ఎలా ఉపయోగించాలి?
          </Typography>
        </Stack>
        <Typography sx={{ fontSize: "0.92rem", color: "text.primary", lineHeight: 1.7 }}>
          1. కింద ఉన్న జాబితా నుండి మీకు కావలసిన పుణ్యక్షేత్రం నొక్కండి.<br />
          2. ఆ క్షేత్రం యొక్క పూజా సంకల్పం మీకు కనిపిస్తుంది.<br />
          3. పక్కవారికి పంపడానికి 'వాట్సాప్ (WhatsApp)' బటన్ ఉపయోగించవచ్చు.
        </Typography>
      </Box>
      <KshetraSankalpa />
    </Box>
  );
}

/* =========================================================
   Main Page Component
========================================================= */
export default function SankalpamPage() {
  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Box sx={{ bgcolor: CREAM, minHeight: "100vh", py: { xs: 3, sm: 5 }, px: { xs: 2, sm: 3 } }}>
      {!mounted ? (
        <Box aria-busy="true" sx={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <CircularProgress aria-label="లోడ్ అవుతోంది" sx={{ color: TEAL }} />
        </Box>
      ) : (
        <Box sx={{ maxWidth: 680, mx: "auto" }}>
          <Box sx={{ textAlign: "center", mb: 3 }}>
            <Typography sx={{ fontWeight: 900, color: TEAL, fontSize: { xs: "1.6rem", sm: "2rem" }, mb: 0.5 }}>
              సంకల్పం చూసే విధానం
            </Typography>
            <Typography sx={{ fontSize: "1rem", color: "text.secondary", fontWeight: 500 }}>
              పూజలు, వ్రతాల సమయంలో చెప్పవలసిన సంకల్ప వాక్యం
            </Typography>
          </Box>

          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            variant="fullWidth"
            sx={{
              mb: 3,
              bgcolor: CREAM_CARD,
              borderRadius: "14px",
              border: `2px solid ${BORDER}`,
              minHeight: 52,
              "& .MuiTab-root": { textTransform: "none", fontWeight: 800, fontSize: { xs: "0.95rem", sm: "1.05rem" }, minHeight: 52 },
              "& .Mui-selected": { color: `${TEAL} !important`, bgcolor: `${TEAL}0A` },
              "& .MuiTabs-indicator": { backgroundColor: TEAL, height: 3 },
            }}
          >
            <Tab icon={<MyLocationRoundedIcon sx={{ fontSize: 20 }} />} iconPosition="start" label="మీ ఊరి సంకల్పం" />
            <Tab icon={<TempleHinduRoundedIcon sx={{ fontSize: 20 }} />} iconPosition="start" label="పుణ్యక్షేత్రాలు" />
            <Tab icon={<PlaceRoundedIcon sx={{ fontSize: 20 }} />} iconPosition="start" label="క్షేత్రాల జాబితా" />
          </Tabs>

          {tab === 0 && <DynamicSankalpaTab />}
          {tab === 1 && <StandardSankalpaTab />}
          {tab === 2 && <KshetraSankalpaTabWrapper />}

          <Alert
            icon={<InfoRoundedIcon sx={{ color: GOLD, fontSize: 24 }} />}
            severity="info"
            sx={{
              mt: 4,
              bgcolor: "color-mix(in srgb, var(--focus-ring) 6%, transparent)",
              color: "text.primary",
              border: `1.5px solid ${BORDER}`,
              borderRadius: "14px",
              "& .MuiAlert-message": { fontSize: "0.92rem", lineHeight: 1.7 },
            }}
          >
            <Typography sx={{ fontWeight: 800, color: "var(--warning)", fontSize: "0.95rem", mb: 0.3 }}>
              ముఖ్య గమనిక:
            </Typography>
            మీ ఇంట్లో పూజలు చేసేటప్పుడు మీ పంతులుగారు (ఆచార్యులు) చెప్పే విధానాన్ని లేదా మీ కుటుంబ సాంప్రదాయాన్ని కూడా అనుసరించగలరు.
          </Alert>
        </Box>
      )}
    </Box>
  );
}