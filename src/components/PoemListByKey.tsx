"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { Box, Typography, TextField, Button, Pagination } from "@yuktishaalaa/yuktai/ui";
import SwaramalaRadio from "@/components/radio/SwaramalaRadio";
import PoemCardNew from "./PoemCardNew";
import GeetaReader from "@/components/geeta/GeetaReader";
import { POETRY_COLLECTIONS } from "@/types/poetry";

interface Poem {
  title: string;
  content: string;
  slug?: string;
}

interface Props {
  apiKey: string;
  poetryName: string;
  authors: string | string[];
}

const ITEMS_PER_PAGE = 10;

function toPoemMap(data: unknown): Record<string, string> {
  if (!data || typeof data !== "object") return {};
  const record = data as Record<string, unknown>;
  const poems = record.poems;
  if (!poems || typeof poems !== "object") return record as Record<string, string>;
  return poems as Record<string, string>;
}

const GenericPoemList: React.FC<Props> = ({ apiKey, poetryName, authors }) => {
  const [poems, setPoems] = useState<Poem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [viewAll, setViewAll] = useState(false);

  const sortPoems = (list: Poem[]) =>
    [...list].sort((a, b) => {
      const n = (title: string) => {
        const match = title.match(/\d+/);
        return match ? parseInt(match[0], 10) : 0;
      };
      return n(a.title) - n(b.title);
    });

  useEffect(() => {
    const fetchPoems = async () => {
      setLoading(true);
      setError(null);
      setSearch("");
      setPage(1);

      try {
        if (apiKey === "all") {
          const collections = POETRY_COLLECTIONS.filter(
            (p) => p.key !== "YajnavalkyaSatakam" && p.key !== "Geeta"
          );

          const responses = await Promise.all(
            collections.map((collection) =>
              fetch(`/api/poems?key=${collection.key}`).then((response) => {
                if (!response.ok) throw new Error(`Failed to load ${collection.key}`);
                return response.json();
              })
            )
          );

          const merged: Poem[] = responses.flatMap((data, index) =>
            Object.entries(toPoemMap(data)).map(([title, content]) => ({
              title: `${collections[index].label} – ${title}`,
              content,
              slug: `${collections[index].key}-${title}`,
            }))
          );

          setPoems(sortPoems(merged));
          return;
        }

        const res = await fetch(`/api/poems?key=${apiKey}`);
        if (!res.ok) throw new Error(`Failed to load ${apiKey}`);
        const data = await res.json();

        const poemArray: Poem[] = Object.entries(toPoemMap(data)).map(
          ([title, content]) => ({
            title,
            content,
            slug: `${apiKey}-${title}`,
          })
        );

        setPoems(sortPoems(poemArray));
      } catch (error) {
        console.error("Error loading poems:", error);
        setPoems([]);
        setError("పద్యాలను లోడ్ చేయడంలో లోపం వచ్చింది.");
      } finally {
        setLoading(false);
      }
    };

    fetchPoems();
  }, [apiKey]);

  const filtered = useMemo(() => {
    const query = search.trim();
    if (!query) return poems;
    return poems.filter(
      (poem) => poem.title.includes(query) || poem.content.includes(query)
    );
  }, [poems, search]);

  const itemsPerPage = viewAll ? Math.max(filtered.length, 1) : ITEMS_PER_PAGE;
  const totalPages = filtered.length > 0 ? Math.ceil(filtered.length / itemsPerPage) : 0;
  const current = viewAll
    ? filtered
    : filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  useEffect(() => {
    setPage(1);
  }, [search, viewAll, apiKey]);

  return (
    <Box sx={{ p: { xs: 1, sm: 2, md: 3 }, maxWidth: 900, mx: "auto" }}>
      <Typography
        align="center"
        fontWeight={700}
        sx={{ fontSize: "calc(var(--telugu-font-size) * 1.5)", mb: 1 }}
      >
        {poetryName}
      </Typography>

      <Typography align="center" sx={{ mb: 2, fontSize: "var(--telugu-font-size)" }}>
        మొత్తం పద్యాలు: <strong>{filtered.length}</strong>
      </Typography>

      <TextField
        label="పద్యం కోసం వెతకండి..."
        fullWidth
        size="small"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 3 }}
      />

      <Box textAlign="center" mb={3}>
        <Button variant={viewAll ? "outlined" : "contained"} onClick={() => setViewAll((v) => !v)}>
          {viewAll ? "పేజీలవారీగా చూడండి" : "అన్ని పద్యాలు చూడండి"}
        </Button>
      </Box>

      {/* =====================================================
          🎧 SWARAMALA RADIO
          Uses `filtered` (search-matched poems across the whole
          collection), not `current` (just this page's 10), so
          next/prev/shuffle plays through the full result set.
          Hidden while loading, on error, or when search yields
          no results.
      ===================================================== */}
      {!loading && !error && filtered.length > 0 && (
        <SwaramalaRadio
          tracks={filtered.map((p, i) => ({
            id: p.slug ?? String(i),
            title: p.title,
            subtitle: "పైన నొక్కి వినడం మొదలుపెట్టండి",
            text: p.content,
          }))}
        />
      )}

      {loading && (
        <Typography align="center" sx={{ py: 4, fontSize: "var(--telugu-font-size)" }}>
          లోడ్ అవుతోంది…
        </Typography>
      )}

      {error && (
        <Typography align="center" color="error" sx={{ py: 3, fontSize: "var(--telugu-font-size)" }}>
          {error}
        </Typography>
      )}

      {!loading && !error && filtered.length === 0 && (
        <Typography align="center" sx={{ py: 4, opacity: 0.7, fontSize: "var(--telugu-font-size)" }}>
          పద్యాలు కనబడలేదు.
        </Typography>
      )}

      {!loading &&
        !error &&
        current.map((poem) => (
          <PoemCardNew key={poem.slug} poem={poem} authors={authors} poetryName={poetryName} />
        ))}

      {!viewAll && totalPages > 1 && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination count={totalPages} page={page} onChange={(_, value) => setPage(value)} />
        </Box>
      )}
    </Box>
  );
};

const PoemListByKey: React.FC<Props> = (props) => {
  if (props.apiKey === "Geeta") {
    return (
      <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>
        <Suspense fallback={<Typography align="center">లోడ్ అవుతోంది…</Typography>}>
          <GeetaReader fallbackAuthors={props.authors} />
        </Suspense>
      </Box>
    );
  }

  return <GenericPoemList {...props} />;
};

export default PoemListByKey;