// components/MantraSearchBox.tsx
import React from "react";
import { TextField, Button } from "@mui/material";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

const MantraSearchBox: React.FC<Props> = ({ value, onChange }) => {
  return (
    <div style={{ display: "flex", justifyContent: "center", width: "100%" }}>
      <TextField
        size="small"
        label="మంత్రంలో శోధించండి"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: "92%", maxWidth: "430px" }}
      />

      {value && (
        <Button
          variant="outlined"
          color="error"
          onClick={() => onChange("")}
          style={{ marginLeft: "6px", height: "40px" }}
        >
          Clear
        </Button>
      )}
    </div>
  );
};

export default MantraSearchBox;
