"use client";

import { Box, Typography } from "@mui/material";
import { Question } from "@/types/quiz";

export default function AnswerReview({
  questions,
}: {
  questions: Question[];
}) {
  return (
    <Box mt={4}>
      <Typography variant="h6" mb={2}>
        సమాధానాల సమీక్ష
      </Typography>

      {questions.map((q, i) => (
        <Box key={i} mb={2}>
          <Typography fontWeight="bold">
            {i + 1}. {q.q}
          </Typography>

          <Typography color="success.main">
            ✔️ సరైనది: {q.options[q.answer]}
          </Typography>

          {q.selected !== q.answer && q.selected !== null && (
            <Typography color="error.main">
              ❌ మీరు ఎంచుకున్నది: {q.options[q.selected]}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}
