"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Pagination,
} from "@mui/material";

import PoemCardNew from "./PoemCardNew";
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

const PoemListByKey: React.FC<Props> = ({
  apiKey,
  poetryName,
  authors,
}) => {
  const [poems, setPoems] = useState<Poem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [viewAll, setViewAll] = useState(false);

  /* =========================================================
     🔢 Numeric Sort
  ========================================================= */

  const sortPoems = (list: Poem[]) =>
    [...list].sort((a, b) => {
      const n = (title: string) => {
        const match = title.match(/\d+/);
        return match ? parseInt(match[0], 10) : 0;
      };

      return n(a.title) - n(b.title);
    });

  /* =========================================================
     📥 Load Poems
  ========================================================= */

  useEffect(() => {
    const fetchPoems = async () => {
      setLoading(true);
      setError(null);
      setSearch("");
      setPage(1);

      try {
        /* =====================================================
           ✅ CASE 1: GEETA

           Reads:

           src/data/Geeta/chapter1.md

           through:

           /api/geeta/chapter1

           Markdown format:

           ### శ్లోకం

           Shloka text

           **భావము:**

           Bhavam text
        ===================================================== */

        if (apiKey === "Geeta") {
          const res = await fetch("/api/geeta/chapter1");

          if (!res.ok) {
            throw new Error(
              "Failed to load Geeta chapter"
            );
          }

          const data = await res.json();

          const markdown =
            typeof data.content === "string"
              ? data.content
              : "";

          if (!markdown) {
            setPoems([]);
            return;
          }

          /*
           * Split the complete Markdown by:
           *
           * ### శ్లోకం
           */

          const sections = markdown.split("### శ్లోకం");

          const geetaPoems: Poem[] = sections
            .slice(1)
            .map((section: string, index: number) => {
              /*
               * Split:
               *
               * श्लोक
               *
               * **భావము:**
               *
               * భావము
               */

              const parts = section.split(
                "**భావము:**"
              );

              const shloka = (parts[0] || "")
                .replace(/^#+.*$/gm, "")
                .trim();

              const bhavam = (parts[1] || "")
                .replace(/^#+.*$/gm, "")
                .trim();

              if (!shloka) {
                return null;
              }

              /*
               * Keep both together so the existing
               * PoemCardNew can display / read / share them.
               */

              const content = [
                shloka,
                "",
                "భావము:",
                "",
                bhavam,
              ]
                .join("\n")
                .trim();

              return {
                title: `శ్లోకం ${index + 1}`,
                content,
                slug: `Geeta-chapter1-${index + 1}`,
              };
            })
            .filter(
              (poem: Poem | null): poem is Poem =>
                poem !== null
            );

          setPoems(sortPoems(geetaPoems));

          return;
        }

        /* =====================================================
           ✅ CASE 2: ALL POEMS
        ===================================================== */

        if (apiKey === "all") {
          const collections =
            POETRY_COLLECTIONS.filter(
              (p) =>
                p.key !== "YajnavalkyaSatakam" &&
                p.key !== "Geeta"
            );

          const responses = await Promise.all(
            collections.map((collection) =>
              fetch(
                `/api/poems?key=${collection.key}`
              ).then((response) => {
                if (!response.ok) {
                  throw new Error(
                    `Failed to load ${collection.key}`
                  );
                }

                return response.json();
              })
            )
          );

          const merged: Poem[] =
            responses.flatMap(
              (data, index) =>
                Object.entries(
                  data.poems || data
                ).map(
                  ([title, content]: any) => ({
                    title: `${collections[index].label} – ${title}`,
                    content,
                    slug: `${collections[index].key}-${title}`,
                  })
                )
            );

          setPoems(sortPoems(merged));

          return;
        }

        /* =====================================================
           ✅ CASE 3: NORMAL SINGLE COLLECTION

           RamachandraPrabhu
           DasarathiKaruNapaYonidhi
           YajnavalkyaSatakam
        ===================================================== */

        const res = await fetch(
          `/api/poems?key=${apiKey}`
        );

        if (!res.ok) {
          throw new Error(
            `Failed to load ${apiKey}`
          );
        }

        const data = await res.json();

        const poemArray: Poem[] =
          Object.entries(
            data.poems || data
          ).map(
            ([title, content]: any) => ({
              title,
              content,
              slug: `${apiKey}-${title}`,
            })
          );

        setPoems(sortPoems(poemArray));
      } catch (error) {
        console.error(
          "Error loading poems:",
          error
        );

        setPoems([]);

        setError(
          apiKey === "Geeta"
            ? "యాజ్ఞవల్క్య గీతను లోడ్ చేయడంలో లోపం వచ్చింది."
            : "పద్యాలను లోడ్ చేయడంలో లోపం వచ్చింది."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPoems();
  }, [apiKey]);

  /* =========================================================
     🔍 SEARCH / FILTER
  ========================================================= */

  const filtered = useMemo(() => {
    const query = search.trim();

    if (!query) {
      return poems;
    }

    return poems.filter(
      (poem) =>
        poem.title.includes(query) ||
        poem.content.includes(query)
    );
  }, [poems, search]);

  /* =========================================================
     📄 PAGINATION
  ========================================================= */

  const itemsPerPage = viewAll
    ? Math.max(filtered.length, 1)
    : ITEMS_PER_PAGE;

  const totalPages =
    filtered.length > 0
      ? Math.ceil(
          filtered.length / itemsPerPage
        )
      : 0;

  const current = viewAll
    ? filtered
    : filtered.slice(
        (page - 1) * ITEMS_PER_PAGE,
        page * ITEMS_PER_PAGE
      );

  /* =========================================================
     🔄 RESET PAGE
  ========================================================= */

  useEffect(() => {
    setPage(1);
  }, [search, viewAll, apiKey]);

  /* =========================================================
     🎨 UI
  ========================================================= */

  return (
    <Box
      sx={{
        p: { xs: 1, sm: 2, md: 3 },
        maxWidth: 900,
        mx: "auto",
      }}
    >
      {/* =====================================================
          TITLE
      ===================================================== */}

      <Typography
        align="center"
        fontWeight={700}
        sx={{
          fontSize:
            "calc(var(--telugu-font-size) * 1.5)",
          mb: 1,
        }}
      >
        {poetryName}
      </Typography>

      {/* =====================================================
          TOTAL
      ===================================================== */}

      <Typography
        align="center"
        sx={{
          mb: 2,
          fontSize:
            "var(--telugu-font-size)",
        }}
      >
        మొత్తం{" "}
        {apiKey === "Geeta"
          ? "శ్లోకములు"
          : "పద్యాలు"}
        : <strong>{filtered.length}</strong>
      </Typography>

      {/* =====================================================
          SEARCH
      ===================================================== */}

      <TextField
        label={
          apiKey === "Geeta"
            ? "శ్లోకం లేదా భావము కోసం వెతకండి..."
            : "పద్యం కోసం వెతకండి..."
        }
        fullWidth
        size="small"
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
        sx={{
          mb: 3,
        }}
      />

      {/* =====================================================
          VIEW ALL
      ===================================================== */}

      <Box
        textAlign="center"
        mb={3}
      >
        <Button
          variant={
            viewAll
              ? "outlined"
              : "contained"
          }
          onClick={() =>
            setViewAll(
              (value) => !value
            )
          }
        >
          {viewAll
            ? "పేజీలవారీగా చూడండి"
            : apiKey === "Geeta"
              ? "అన్ని శ్లోకములు చూడండి"
              : "అన్ని పద్యాలు చూడండి"}
        </Button>
      </Box>

      {/* =====================================================
          LOADING
      ===================================================== */}

      {loading && (
        <Typography
          align="center"
          sx={{
            py: 4,
            fontSize:
              "var(--telugu-font-size)",
          }}
        >
          లోడ్ అవుతోంది…
        </Typography>
      )}

      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <Typography
          align="center"
          color="error"
          sx={{
            py: 3,
            fontSize:
              "var(--telugu-font-size)",
          }}
        >
          {error}
        </Typography>
      )}

      {/* =====================================================
          NO DATA
      ===================================================== */}

      {!loading &&
        !error &&
        filtered.length === 0 && (
          <Typography
            align="center"
            sx={{
              py: 4,
              opacity: 0.7,
              fontSize:
                "var(--telugu-font-size)",
            }}
          >
            {apiKey === "Geeta"
              ? "శ్లోకములు కనబడలేదు."
              : "పద్యాలు కనబడలేదు."}
          </Typography>
        )}

      {/* =====================================================
          POEM / SHLOKA CARDS

          ⭐ SAME PoemCardNew
          ⭐ NO NEW COMPONENT
      ===================================================== */}

      {!loading &&
        !error &&
        current.map((poem) => (
          <PoemCardNew
            key={poem.slug}
            poem={poem}
            authors={authors}
            poetryName={poetryName}
          />
        ))}

      {/* =====================================================
          PAGINATION
      ===================================================== */}

      {!viewAll &&
        totalPages > 1 && (
          <Box
            display="flex"
            justifyContent="center"
            mt={4}
          >
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, value) =>
                setPage(value)
              }
            />
          </Box>
        )}
    </Box>
  );
};

export default PoemListByKey;