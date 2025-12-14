// components/MantraSearchBox.tsx
import React from "react";
import { TextField, Button, Box } from "@mui/material";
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
    >sfasfdsafasfs
      <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
        <TextField
          size="small"
          label="మంత్రంలో శోధించండి"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          sx={{ width: "92%", maxWidth: 430 }}
        />

        {value && (
          <Button
            variant="outlined"
            color="error"
            onClick={() => onChange("")}
            sx={{ ml: 0.75, height: 40 }}
          >
            Clear
          </Button>
        )}
      </Box>
    </ShowHideSection>
  );
};

export default MantraSearchBox;
