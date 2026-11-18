"use client";

import React from "react";
import { TextField, Button, Box } from "@yuktishaalaa/yuktai/ui";
import ShowHideSection from "@/components/ShowHideSection";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

const MantraSearchBox: React.FC<Props> = ({ value, onChange }) => {
  return (
    <ShowHideSection
      id="mantra-search-box"
      closedLabel="శోధన"
      openLabel="దాచు"
      defaultOpen={false}
      align="right"
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          gap: 1,
          flexWrap: "wrap",
        }}
      >
        <TextField
          size="small"
          label="మంత్రంలో శోధించండి"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          sx={{ width: "92%", maxWidth: 430 }}
          inputProps={{
            "aria-label": "మంత్రంలో శోధించండి",
          }}
        />

        {value && (
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => onChange("")}
            aria-label="శోధన తొలగించు"
            sx={{ minHeight: 40 }}
          >
            Clear
          </Button>
        )}
      </Box>
    </ShowHideSection>
  );
};

export default MantraSearchBox;
