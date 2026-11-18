"use client";

import { useState } from "react";
import { Close as CloseIcon } from "../../lib/yuktai-icons";
import { WarningAmber as WarningAmberIcon } from "../../lib/yuktai-icons";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
} from "@yuktishaalaa/yuktai/ui";

interface Props {
  onCancel: () => void;
}

export default function CancelQuizButton({ onCancel }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* --------- CANCEL BUTTON --------- */}
      <Button
        variant="outlined"
        color="error"
        size="small"
        startIcon={<CloseIcon />}
        onClick={() => setOpen(true)}
        sx={{
          textTransform: "none",
          fontSize: {
            xs: "0.75rem",
            sm: "0.85rem",
          },
        }}
      >
        క్విజ్ రద్దు
      </Button>

      {/* --------- CONFIRM DIALOG --------- */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle
          display="flex"
          alignItems="center"
          gap={1}
        >
          <WarningAmberIcon color="error" />
          క్విజ్‌ను రద్దు చేయాలా?
        </DialogTitle>

        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            మీరు క్విజ్‌ను రద్దు చేస్తే:
          </Typography>

          <Typography
            variant="body2"
            color="error"
            mt={1}
          >
            • మీ ప్రస్తుత ప్రోగ్రెస్ పూర్తిగా కోల్పోతారు  
            • మళ్లీ Level 1 నుండి ప్రారంభించాలి
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setOpen(false)}
            color="inherit"
          >
            వద్దు
          </Button>

          <Button
            onClick={() => {
              setOpen(false);
              onCancel();
            }}
            color="error"
            variant="contained"
          >
            అవును, రద్దు చేయండి
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
