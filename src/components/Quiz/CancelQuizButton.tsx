"use client";

import CloseIcon from "@mui/icons-material/Close";
import { Button } from "@mui/material";

export default function CancelQuizButton({
  onCancel,
}: {
  onCancel: () => void;
}) {
  return (
    <Button
      variant="outlined"
      color="error"
      size="small"
      startIcon={<CloseIcon />}
      onClick={() => {
        const ok = confirm(
          "క్విజ్‌ను రద్దు చేయాలనుకుంటున్నారా?\nమీ ప్రోగ్రెస్ కోల్పోతారు."
        );
        if (ok) onCancel();
      }}
    >
      Cancel Quiz
    </Button>
  );
}
