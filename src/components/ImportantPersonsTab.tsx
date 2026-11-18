"use client";

import React, { useState } from "react";
import {
  Box,
  Typography,
  Avatar,
  Dialog,
  DialogContent,
  IconButton,
  ButtonBase,
  Chip,
  Fade,
  Grow,
  Grid,
} from "@yuktishaalaa/yuktai/ui";
import { CloseRounded as CloseRoundedIcon } from "../lib/yuktai-icons";
import { ZoomInRounded as ZoomInRoundedIcon } from "../lib/yuktai-icons";
import { AutoStoriesRounded as AutoStoriesRoundedIcon } from "../lib/yuktai-icons";
import { FormatQuoteRounded as FormatQuoteRoundedIcon } from "../lib/yuktai-icons";

type Person = {
  id: string;
  name: string;
  title?: string;
  bio?: string;
  quote?: string;
  image: string;
};

const PERSONS: Person[] = [
  {
    id: "veeraraghava-sastry",
    name: " బ్రహ్మశ్రీ శ్రీకారం వీర రాఘవ శాస్త్రి గారు",
    title: "సూర్యోపాసకులు",
    quote: "నిత్యం సూర్యోపాసనయే నిజమైన ఆరాధన.",
    bio: "నిత్యం సూర్యోపాసన చేస్తూ, వేద సంప్రదాయాన్ని కాపాడుతూ, అనేకమందికి సంధ్యావందన, గాయత్రీ మంత్రోపదేశం చేసిన గురుతుల్యులు.",
    image: "/icons/srikaramu.jpeg",
  },
  {
    id: "mudda-prabhakara-sastry",
    name: "బ్రహ్మశ్రీ ముద్దా ప్రభాకర శాస్త్రి గారు",
    title: "కాణ్వశాఖాశిరోమణి, మహాపౌరాణోపాసకులు & పండిత ప్రకాండులు",
    quote: "ధర్మ ప్రచారమే ఋషి ఋణాన్ని తీర్చుకునే మార్గం.",
    bio: "మహాపౌరాణోపాసకులు, కాణ్వభూషణులు, కాణ్వశాఖాశిరోమణి, యశోభూషణులు, తేజస్సంపన్నులు, విద్వత్ఫణి, గురువరేణ్యులు, విద్యావాచస్పతి, సువర్ణ కంకణ, గండ పెండేరాది పలు సన్మాన గ్రహీతలు, వివిధ బిరుదాంకితులు, జగద్విఖ్యాతులైన ప్రథమ శాఖ స్మార్త పురోహితులు, పండిత ప్రకాండులు బ్రహ్మశ్రీ ముద్దా ప్రభాకర శాస్త్రి గారు.\n\nబ్రహ్మశ్రీ ముద్దా సుబ్బయ్య గారు, సీతారామమ్మ గారల ద్వితీయ పుత్రరత్నం. ముద్దా వారి వంశాభరణం. సుప్రసిద్ధ వేద శాస్త్రస్మార్త పండితులు బ్రహ్మశ్రీ ముద్దా వేంకటప్పయ్య శాస్త్రి గారి శిష్యరత్నం, ముద్దుల మనవడు. జగద్విఖ్యా తసౌరో పాసకులు బ్రహ్మశ్రీ శ్రీకారం వీరరాఘవశాస్త్రి గారి ప్రియశిష్యులు. ధర్మశాస్త్ర పాండిత్యంలో, శాస్త్రవాదనలలో అపర యాజ్ఞవల్క్యులు, బహుముఖ ప్రజ్ఞాశాలి. ధర్మశాస్త్ర విషయ సముపార్జనలో ఉత్తమశోధన, సాధన, కృషి చేసిన సుజ్ఞానమూర్తి. పలుమార్లు సుప్రసిద్ధ పవిత్రక్షేత్ర యాత్రలు చేసిన, చేయించిన పుణ్యమూర్తి, సౌజన్యమూర్తి.\n\nదాదాపు అన్ని పుష్కరయాత్రలు చేసి, అరుదుగా వచ్చే మహోదయం వంటి సింధు స్నానాలు, పలు పవిత్ర జీవనదుల్లో అనేకసార్లు తీర్థస్నానాలు ఆచరించిన పవిత్రమూర్తి. పవిత్ర నదీ స్నానములతో మంత్ర, జప అనుష్ఠానముతో పవిత్రమైన దేహము వారిది. వారికి నమస్కరిస్తే త్రివేణి సంగమ స్నానం చేసినట్లే. తన మంత్రశక్తిచే ఏకపాదముతో ప్రత్యేక విశిష్ట రీతితో చేసే సూర్యనమస్కారములతో పలు కుటుంబాలకు మేలు చేసిన పరోపకారి. పలు శిష్యులకు విలువైన విద్యను నేర్పిన సద్గురుమూర్తి. తన మంత్రవిద్యను, మంత్రదీక్షను అనేక మందికి పంచిపెట్టిన మంత్రోపదేశకులు. ధర్మసూక్ష్మములను వాటి మూలములను సహేతుకంగా, సప్రమాణంగా వివరించి చెప్పి సందేహ నివృత్తి చేసే ధీశాలి.\n\nశ్రీ యాజ్ఞవల్క్య రుద్రాభిషేక సమితిని ఏర్పాటు చేసి, అనేక మందికి ప్రతి మాస శివరాత్రి రుద్రాభిషేకము చేయించి, వారి అందరిలో ఆధ్యాత్మిక చైతన్యాన్ని కలిగించిన ఈశ్వరార్చన కళా శీలురు. నిత్య చైతన్యమూర్తి. రుద్రాభిషేక సమితి ద్వారా, అలాగే అనేక వివిధ సమావేశాల ద్వారా ధర్మప్రచారం చేసి ఋషి ఋణాన్ని తీర్చుకునే గొప్ప ప్రయత్నం చేసినట్టివారు. వారి మాటలు వెలుగు బాటలు. చతుర వచో నిధి అయిన శ్రీ ప్రభాకరుని ప్రసంగాలు ప్రభా-కర దీపికలై, సుజ్ఞాన చంద్రికలై, పండిత పామర జన రంజకము గా ఉండేవి. వారి కంఠము, వారి మంత్ర పఠనము ఆపాత మధురము. సకల జన సమ్మోహనం. సహృదయ నైవేద్యం. వారి దీవెనలు, ఆశీస్సులు సకల శుభదాయకములు. అన్నిటికీ మించి మంచి మనసున్న మనిషి, మనీషి.",
    image: "/icons/muddaprabhakar.png",
  },
  {
    id: "kuchi-srihari",
    name: " బ్రహ్మశ్రీ కూచి శ్రీహరి గారు",
    title: "సంస్కృత పండితులు (M.A. సంస్కృతం)",
    quote: "యాజ్ఞవల్క్య మహర్షి బోధనలు నేటికీ మనకు మార్గదర్శకం.",
    bio: "కాకినాడలో నివసిస్తూ, వాజసనేయీ సంధ్యావందన తరగతులు నిర్వహిస్తూ, యాజ్ఞవల్క్య మహర్షి గురించి రచనలు, ప్రసంగాలు చేస్తూ వేద సంప్రదాయ వ్యాప్తికి కృషి చేస్తున్న గురుతుల్యులు.",
    image: "/icons/srihari.jpg",
  },
];

const TEAL = "#164E43";
const TEAL_SOFT = "#2D6A5A";
const GOLD = "#A66A2C";
const CREAM = "#F7F3EA";
const CREAM_CARD = "#FFFDF8";
const BORDER = "#E4D6B4";

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return (words[0]?.[0] ?? "") + (words[1]?.[0] ?? "") || "?";
}

const AVATAR_COLORS = [TEAL, GOLD, "#3D6E5F", "#8B4513", "#0F4C43"];

function colorForId(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function PersonAvatar({
  person,
  size = 88,
  onOpen,
}: {
  person: Person;
  size?: number;
  onOpen: (p: Person) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const hasImage = Boolean(person.image) && !imgFailed;

  return (
    <ButtonBase
      onClick={() => onOpen(person)}
      aria-label={`${person.name} వివరాలు మరియు ఫోటో చూడండి`}
      sx={{
        borderRadius: "50%",
        position: "relative",
        width: size,
        height: size,
        flexShrink: 0,
        transition: "transform 0.2s ease",
        "&:hover": { transform: "scale(1.04)" },
      }}
    >
      {hasImage ? (
        <Avatar
          src={person.image}
          alt={person.name}
          imgProps={{ onError: () => setImgFailed(true) }}
          sx={{
            width: size,
            height: size,
            border: `3px solid ${CREAM_CARD}`,
            boxShadow: `0 0 0 2px ${BORDER}`,
          }}
        />
      ) : (
        <Avatar
          sx={{
            width: size,
            height: size,
            bgcolor: colorForId(person.id),
            fontWeight: 700,
            fontSize: size / 2.6,
            border: `3px solid ${CREAM_CARD}`,
            boxShadow: `0 0 0 2px ${BORDER}`,
          }}
        >
          {getInitials(person.name)}
        </Avatar>
      )}

      <Box
        sx={{
          position: "absolute",
          bottom: 2,
          right: 2,
          width: 30,
          height: 30,
          borderRadius: "50%",
          bgcolor: TEAL,
          border: `2.5px solid ${CREAM_CARD}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ZoomInRoundedIcon sx={{ fontSize: 17, color: "#fff" }} />
      </Box>
    </ButtonBase>
  );
}

export default function ImportantPersonsTab() {
  const [openPerson, setOpenPerson] = useState<Person | null>(null);

  return (
    <Box sx={{ bgcolor: CREAM, py: { xs: 4, sm: 6 }, px: { xs: 2, sm: 3 } }}>
      {/* ── Hero Header ── */}
      <Box sx={{ maxWidth: 720, mx: "auto", textAlign: "center", mb: { xs: 4, sm: 6 } }}>
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 64,
            height: 64,
            borderRadius: "50%",
            bgcolor: `${GOLD}14`,
            mb: 2,
          }}
        >
          <AutoStoriesRoundedIcon sx={{ fontSize: 32, color: GOLD }} />
        </Box>

        <Typography
          sx={{
            fontWeight: 800,
            color: TEAL,
            fontSize: { xs: "1.6rem", sm: "2rem" },
            lineHeight: 1.3,
            mb: 1.25,
          }}
        >
          ముఖ్యమైన మహానుభావులు
        </Typography>

        <Typography
          sx={{
            fontSize: { xs: "0.98rem", sm: "1.05rem" },
            color: "text.secondary",
            lineHeight: 1.8,
            maxWidth: 560,
            mx: "auto",
          }}
        >
          వేద సంప్రదాయాన్ని కాపాడుతూ, తరతరాలకు జ్ఞానాన్ని అందిస్తున్న గురుతుల్యుల గురించి తెలుసుకోండి.
        </Typography>

        <Chip
          label={`${PERSONS.length} మంది గురుతుల్యులు`}
          sx={{
            mt: 2.5,
            bgcolor: `${TEAL}12`,
            color: TEAL,
            fontWeight: 700,
            fontSize: "0.85rem",
            px: 1,
            py: 2.2,
            borderRadius: "999px",
          }}
        />
      </Box>

      {/* ── Grid ── */}
      <Grid container spacing={{ xs: 3, sm: 3.5 }} sx={{ maxWidth: 1080, mx: "auto" }}>
        {PERSONS.map((person, idx) => (
          <Grid size={{ xs: 12, sm: 6 }} key={person.id}>
            <Grow in timeout={400 + idx * 150}>
              <Box
                onClick={() => setOpenPerson(person)}
                sx={{
                  position: "relative",
                  bgcolor: CREAM_CARD,
                  border: `1.5px solid ${BORDER}`,
                  borderRadius: "22px",
                  overflow: "hidden",
                  height: "100%",
                  cursor: "pointer",
                  transition: "box-shadow 0.25s ease, transform 0.25s ease",
                  "&:hover": {
                    boxShadow: `0 8px 28px ${TEAL}1A`,
                    transform: "translateY(-3px)",
                  },
                }}
              >
                <Box
                  sx={{
                    height: 5,
                    background: `linear-gradient(90deg, ${GOLD}, ${TEAL})`,
                  }}
                />

                <Box sx={{ p: { xs: 3, sm: 3.5 } }}>
                  <Box sx={{ display: "flex", gap: 2.25, alignItems: "flex-start" }}>
                    <PersonAvatar person={person} onOpen={setOpenPerson} />

                    <Box sx={{ minWidth: 0, pt: 0.5 }}>
                      <Typography
                        sx={{
                          fontWeight: 800,
                          fontSize: { xs: "1.15rem", sm: "1.25rem" },
                          lineHeight: 1.35,
                          color: TEAL,
                        }}
                      >
                        {person.name}
                      </Typography>

                      {person.title && (
                        <Chip
                          label={person.title}
                          size="small"
                          sx={{
                            mt: 0.75,
                            bgcolor: `${GOLD}14`,
                            color: GOLD,
                            fontWeight: 700,
                            fontSize: "0.78rem",
                            height: "auto",
                            py: 0.5,
                            "& .MuiChip-label": {
                              whiteSpace: "normal",
                            },
                          }}
                        />
                      )}
                    </Box>
                  </Box>

                  {person.quote && (
                    <Box
                      sx={{
                        mt: 2.5,
                        display: "flex",
                        gap: 1,
                        alignItems: "flex-start",
                        bgcolor: `${TEAL}06`,
                        border: `1px dashed ${BORDER}`,
                        borderRadius: "12px",
                        px: 2,
                        py: 1.5,
                      }}
                    >
                      <FormatQuoteRoundedIcon
                        sx={{ fontSize: 20, color: `${TEAL}55`, flexShrink: 0, mt: 0.2 }}
                      />
                      <Typography
                        sx={{
                          fontStyle: "italic",
                          fontSize: { xs: "0.92rem", sm: "0.96rem" },
                          color: TEAL_SOFT,
                          lineHeight: 1.7,
                        }}
                      >
                        {person.quote}
                      </Typography>
                    </Box>
                  )}

                  {person.bio && (
                    <Typography
                      sx={{
                        mt: 2,
                        fontSize: { xs: "0.93rem", sm: "0.96rem" },
                        lineHeight: 1.8,
                        color: "text.secondary",
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {person.bio}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Grow>
          </Grid>
        ))}
      </Grid>

      {/* ── Dialog ── */}
      <Dialog
        open={Boolean(openPerson)}
        onClose={() => setOpenPerson(null)}
        maxWidth="md"
        fullWidth
        scroll="paper"
        aria-labelledby="person-image-dialog-title"
        PaperProps={{
          sx: {
            borderRadius: "20px",
            maxHeight: "85vh",
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        {/* Modal Sticky Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            px: 3,
            py: 2,
            bgcolor: TEAL,
            color: "#fff",
            flexShrink: 0,
          }}
        >
          <Typography
            id="person-image-dialog-title"
            fontWeight={700}
            sx={{ fontSize: { xs: "1rem", sm: "1.15rem" } }}
          >
            {openPerson?.name}
          </Typography>
          <IconButton
            onClick={() => setOpenPerson(null)}
            aria-label="మూసివేయండి"
            sx={{ color: "#fff", width: 40, height: 40 }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </Box>

        {/* Modal Scrollable Body */}
        <DialogContent
          dividers
          sx={{
            p: { xs: 2.5, sm: 4 },
            bgcolor: CREAM_CARD,
            overflowY: "auto",
          }}
        >
          {openPerson && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {/* Profile Image Box */}
              {openPerson.image && (
                <Box
                  sx={{
                    width: "100%",
                    maxHeight: 400,
                    bgcolor: "#000",
                    borderRadius: "14px",
                    overflow: "hidden",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Box
                    component="img"
                    src={openPerson.image}
                    alt={openPerson.name}
                    sx={{
                      maxWidth: "100%",
                      maxHeight: 400,
                      objectFit: "contain",
                    }}
                  />
                </Box>
              )}

              {/* Title Badge */}
              {openPerson.title && (
                <Box>
                  <Chip
                    label={openPerson.title}
                    sx={{
                      bgcolor: `${GOLD}18`,
                      color: GOLD,
                      fontWeight: 700,
                      fontSize: "0.9rem",
                      height: "auto",
                      py: 0.75,
                      px: 0.5,
                      "& .MuiChip-label": { whiteSpace: "normal" },
                    }}
                  />
                </Box>
              )}

              {/* Quote Block inside Modal */}
              {openPerson.quote && (
                <Box
                  sx={{
                    display: "flex",
                    gap: 1.5,
                    alignItems: "flex-start",
                    bgcolor: `${TEAL}08`,
                    borderLeft: `4px solid ${GOLD}`,
                    borderRadius: "8px",
                    p: 2,
                  }}
                >
                  <FormatQuoteRoundedIcon sx={{ fontSize: 26, color: GOLD, mt: 0.2 }} />
                  <Typography
                    sx={{
                      fontStyle: "italic",
                      fontWeight: 600,
                      fontSize: "1rem",
                      color: TEAL,
                      lineHeight: 1.6,
                    }}
                  >
                    {openPerson.quote}
                  </Typography>
                </Box>
              )}

              {/* Complete Bio (Preserves Paragraph Spaces) */}
              {openPerson.bio && (
                <Typography
                  component="div"
                  sx={{
                    fontSize: { xs: "0.98rem", sm: "1.05rem" },
                    lineHeight: 1.9,
                    color: "text.primary",
                    whiteSpace: "pre-line",
                  }}
                >
                  {openPerson.bio}
                </Typography>
              )}
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}