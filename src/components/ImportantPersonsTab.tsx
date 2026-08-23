"use client";

import React, { useState } from "react";
import { Card, CardContent, Typography, Avatar, Box } from "@mui/material";

type Person = {
  id: string;
  name: string;
  title?: string;
  bio?: string;
  image: string;
};

const PERSONS: Person[] = [
  {
    id: "veeraraghava-sastry",
    name: "శ్రీకారం వీర రాఘవ శాస్త్రి గారు",
    title: "సూర్యోపాసకులు",
    bio: "నిత్యం సూర్యోపాసన చేస్తూ, వేద సంప్రదాయాన్ని కాపాడుతూ, అనేకమందికి సంధ్యావందన, గాయత్రీ మంత్రోపదేశం చేసిన గురుతుల్యులు.",
    image: "/icons/srikara.jpeg",
  },
  {
    id: "kuchi-srihari",
    name: "కూచి శ్రీహరి గారు",
    title: "సంస్కృత పండితులు (M.A. సంస్కృతం)",
    bio: "కాకినాడలో నివసిస్తూ, వాజసనేయీ సంధ్యావందన తరగతులు నిర్వహిస్తూ, యాజ్ఞవల్క్య మహర్షి గురించి రచనలు, ప్రసంగాలు చేస్తూ వేద సంప్రదాయ వ్యాప్తికి కృషి చేస్తున్న గురుతుల్యులు.",
    image: "/icons/srihari.jpeg",
  },
];

/** Builds a short initials string from a Telugu/mixed name for the
 *  fallback avatar, e.g. "శ్రీకారం వీర రాఘవ శాస్త్రి గారు" → "శవ" */
function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const second = words[1]?.[0] ?? "";
  return (first + second) || "?";
}

const AVATAR_COLORS = ["#164E43", "#A66A2C", "#3D6E5F", "#8B4513", "#0F4C43"];

function colorForId(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function PersonAvatar({ person }: { person: Person }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed || !person.image) {
    return (
      <Avatar
        sx={{
          width: 56,
          height: 56,
          bgcolor: colorForId(person.id),
          fontWeight: 700,
          fontSize: "1.1rem",
        }}
      >
        {getInitials(person.name)}
      </Avatar>
    );
  }

  return (
    <Avatar
      src={person.image}
      alt={person.name}
      imgProps={{ onError: () => setImgFailed(true) }}
      sx={{ width: 56, height: 56 }}
    />
  );
}

const ImportantPersonsTab = () => {
  return (
    <div className="bg-slate-50 p-6 rounded-xl shadow">
      <Typography
        variant="h5"
        textAlign="center"
        color="primary"
        fontWeight={700}
        mb={4}
      >
        ముఖ్యమైన మహానుభావులు
      </Typography>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {PERSONS.map((person) => (
          <Card key={person.id} elevation={2}>
            <CardContent className="flex gap-4 items-start">
              <PersonAvatar person={person} />
              <Box>
                <Typography fontWeight={600}>{person.name}</Typography>
                {person.title && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    fontWeight={600}
                    sx={{ mb: person.bio ? 0.5 : 0 }}
                  >
                    {person.title}
                  </Typography>
                )}
                {person.bio && (
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    {person.bio}
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        ))}
      </div>

      <Typography
        variant="caption"
        display="block"
        textAlign="center"
        mt={4}
        color="text.secondary"
      >
      </Typography>
    </div>
  );
};

export default ImportantPersonsTab;