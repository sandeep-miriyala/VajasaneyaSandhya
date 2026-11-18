"use client";

import {
  Box,
  Typography,
  Paper,
  Divider,
  Stack,
} from "@yuktishaalaa/yuktai/ui";
import { CheckCircle as CheckCircleIcon } from "../../lib/yuktai-icons";
import { Cancel as CancelIcon } from "../../lib/yuktai-icons";
import { HelpOutline as HelpOutlineIcon } from "../../lib/yuktai-icons";

import { Question } from "@/types/quiz";

interface Props {
  questions: Question[];
}

export default function AnswerReview({ questions }: Props) {
  return (
    <Box mt={4}>
      {/* ---------- TITLE ---------- */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        mb={2}
      >
        <HelpOutlineIcon color="primary" />
        <Typography
          variant="h6"
          fontWeight="bold"
        >
          సమాధానాల సమీక్ష
        </Typography>
      </Stack>

      {/* ---------- QUESTIONS ---------- */}
      <Stack spacing={2}>
        {questions.map((q, i) => {
          const isCorrect = q.selected === q.answer;

          return (
            <Paper
              key={i}
              elevation={2}
              sx={{
                p: { xs: 2, sm: 2.5 },
                borderRadius: 2,
                bgcolor: isCorrect
                  ? "success.light"
                  : "error.light",
              }}
            >
              {/* QUESTION */}
              <Typography
                fontWeight="bold"
                sx={{
                  fontSize: {
                    xs: "0.95rem",
                    sm: "1rem",
                    md: "1.05rem",
                  },
                }}
              >
                {i + 1}. {q.q}
              </Typography>

              <Divider sx={{ my: 1 }} />

              {/* CORRECT ANSWER */}
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
              >
                <CheckCircleIcon
                  fontSize="small"
                  color="success"
                />
                <Typography
                  color="success.dark"
                  sx={{
                    fontSize: {
                      xs: "0.85rem",
                      sm: "0.9rem",
                    },
                  }}
                >
                  సరైన సమాధానం:{" "}
                  <b>{q.options[q.answer]}</b>
                </Typography>
              </Stack>

              {/* USER ANSWER (IF WRONG) */}
              {!isCorrect && q.selected !== null && (
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  mt={0.5}
                >
                  <CancelIcon
                    fontSize="small"
                    color="error"
                  />
                  <Typography
                    color="error.dark"
                    sx={{
                      fontSize: {
                        xs: "0.85rem",
                        sm: "0.9rem",
                      },
                    }}
                  >
                    మీరు ఎంచుకున్నది:{" "}
                    <b>{q.options[q.selected]}</b>
                  </Typography>
                </Stack>
              )}
            </Paper>
          );
        })}
      </Stack>
    </Box>
  );
}
