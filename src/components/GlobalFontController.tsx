"use client";

import { useEffect, useState } from "react";
import FontControlsTelugu from "@/components/FontSelection";

export default function GlobalFontController() {
  const [fontFamily, setFontFamily] = useState("Gurajada");
  const [fontSize, setFontSize] = useState(1.6);

  useEffect(() => {
    const savedFont = localStorage.getItem("globalFontFamily") || "Gurajada";
    const savedSize = parseFloat(localStorage.getItem("globalFontSize") || "1.6");

    setFontFamily(savedFont);
    setFontSize(savedSize);

    document.documentElement.style.setProperty("--telugu-font", savedFont);
    document.documentElement.style.setProperty("--telugu-size", `${savedSize}rem`);
  }, []);

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "10px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      {/* ⭐ Centered row for controls */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <FontControlsTelugu
          fontFamily={fontFamily}
          setFontFamily={(v) => {
            setFontFamily(v);
            document.documentElement.style.setProperty("--telugu-font", v);
            localStorage.setItem("globalFontFamily", v);
          }}
          fontSize={fontSize}
          setFontSize={(v) => {
            setFontSize(v);
            document.documentElement.style.setProperty("--telugu-size", `${v}rem`);
            localStorage.setItem("globalFontSize", String(v));
          }}
        />
      </div>
    </div>
  );
}
