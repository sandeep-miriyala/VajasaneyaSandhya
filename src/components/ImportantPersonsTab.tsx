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
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ZoomInRoundedIcon from "@mui/icons-material/ZoomInRounded";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import FormatQuoteRoundedIcon from "@mui/icons-material/FormatQuoteRounded";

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
    id: "mudda-prabhakara-sastry",
    name: "బ్రహ్మశ్రీ ముద్దా ప్రభాకర శాస్త్రి గారు",
    title: "మహాపౌరాణోపాసకులు & పండిత ప్రకాండులు",
    quote: "ధర్మ ప్రచారమే ఋషి ఋణాన్ని తీర్చుకునే మార్గం.",
    bio: "కాణ్వశాఖాశిరోమణి, సువర్ణ కంకణాది సన్మాన గ్రహీతలు. ధర్మశాస్త్ర పాండిత్యంలో అపర యాజ్ఞవల్క్యులుగా పేరొంది, శ్రీ యాజ్ఞవల్క్య రుద్రాభిషేక సమితి ద్వారా ఆధ్యాత్మిక చైతన్యాన్ని రగిలించిన మహనీయులు.",
    image: "/icons/muddaprabhakar.png",
  },
  {
    id: "veeraraghava-sastry",
    name: " బ్రహ్మశ్రీ శ్రీకారం వీర రాఘవ శాస్త్రి గారు",
    title: "సూర్యోపాసకులు",
    quote: "నిత్యం సూర్యోపాసనయే నిజమైన ఆరాధన.",
    bio: "నిత్యం సూర్యోపాసన చేస్తూ, వేద సంప్రదాయాన్ని కాపాడుతూ, అనేకమందికి సంధ్యావందన, గాయత్రీ మంత్రోపదేశం చేసిన గురుతుల్యులు.",
    image: "/icons/srikaramu.jpeg",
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
      onClick={() => hasImage && onOpen(person)}
      aria-label={hasImage ? `${person.name} ఫోటో పెద్దదిగా చూడండి` : person.name}
      sx={{
        borderRadius: "50%",
        position: "relative",
        width: size,
        height: size,
        flexShrink: 0,
        transition: "transform 0.2s ease",
        "&:hover": hasImage ? { transform: "scale(1.04)" } : undefined,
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

      {hasImage && (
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
      )}
    </ButtonBase>
  );
}

export default function ImportantPersonsTab() {
  const [openPerson, setOpenPerson] = useState<Person | null>(null);

  return (
    <Box sx={{ bgcolor: CREAM, py: { xs: 4, sm: 6 }, px: { xs: 2, sm: 3 } }}>
      {/* ── Hero header ── */}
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
          వేద సంప్రదాయాన్ని కాపాడుతూ, తరతరాలకు జ్ఞానాన్ని అందిస్తున్న గురుతుల్యుల
          గురించి తెలుసుకోండి.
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

      {/* ── Persons grid ── */}
      <Grid
        container
        spacing={{ xs: 3, sm: 3.5 }}
        sx={{ maxWidth: 1080, mx: "auto" }}
      >
        {PERSONS.map((person, idx) => (
          <Grid size={{ xs: 12, sm: 6 }} key={person.id}>
            <Grow in timeout={400 + idx * 150}>
              <Box
                sx={{
                  position: "relative",
                  bgcolor: CREAM_CARD,
                  border: `1.5px solid ${BORDER}`,
                  borderRadius: "22px",
                  overflow: "hidden",
                  height: "100%",
                  transition: "box-shadow 0.25s ease, transform 0.25s ease",
                  "&:hover": {
                    boxShadow: `0 8px 28px ${TEAL}1A`,
                    transform: "translateY(-3px)",
                  },
                }}
              >
                {/* Top accent band */}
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
                            height: 26,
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

      <Fade in timeout={800}>
        <Typography
          sx={{
            textAlign: "center",
            mt: { xs: 4, sm: 5 },
            fontSize: "0.88rem",
            color: "text.secondary",
            fontStyle: "italic",
          }}
        >
     
        </Typography>
      </Fade>

      {/* ── Full-image dialog ── */}
      <Dialog
        open={Boolean(openPerson)}
        onClose={() => setOpenPerson(null)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="person-image-dialog-title"
        PaperProps={{ sx: { borderRadius: "20px", overflow: "hidden" } }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            px: 2.5,
            py: 1.75,
            bgcolor: TEAL,
            color: "#fff",
          }}
        >
          <Typography
            id="person-image-dialog-title"
            fontWeight={700}
            sx={{ fontSize: "1.05rem" }}
          >
            {openPerson?.name}
          </Typography>
          <IconButton
            onClick={() => setOpenPerson(null)}
            aria-label="మూసివేయండి"
            sx={{ color: "#fff", width: 44, height: 44 }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </Box>

        <DialogContent sx={{ p: 0, bgcolor: "#000" }}>
          {openPerson && (
            <Box
              component="img"
              src={openPerson.image}
              alt={openPerson.name}
              sx={{
                width: "100%",
                height: "auto",
                maxHeight: "75vh",
                objectFit: "contain",
                display: "block",
                mx: "auto",
                bgcolor: "#000",
              }}
            />
          )}
        </DialogContent>

        {(openPerson?.title || openPerson?.bio) && (
          <Box sx={{ p: 2.75, bgcolor: CREAM_CARD }}>
            {openPerson?.title && (
              <Typography sx={{ fontWeight: 700, color: GOLD, fontSize: "0.95rem", mb: 0.75 }}>
                {openPerson.title}
              </Typography>
            )}
            {openPerson?.bio && (
              <Typography sx={{ fontSize: "0.95rem", lineHeight: 1.8, color: "text.secondary" }}>
                {openPerson.bio}
              </Typography>
            )}
          </Box>
        )}
      </Dialog>
    </Box>
  );
}