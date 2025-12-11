"use client";

import FontControlsTelugu from "@/components/FontSelection";
import { useEffect, useState } from "react";

export default function FontControlWrapper() {
  const [fontFamily, setFontFamily] = useState("NTR");
  const [fontSize, setFontSize] = useState(1.6);

  // Load saved settings
  useEffect(() => {
    const savedFont = localStorage.getItem("globalFontFamily") || "NTR";
    const savedSize = parseFloat(localStorage.getItem("globalFontSize") || "1.6");

    setFontFamily(savedFont);
    setFontSize(savedSize);

    document.documentElement.style.setProperty("--telugu-font", savedFont);
    document.documentElement.style.setProperty("--telugu-size", `${savedSize}rem`);
  }, []);

  return (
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
  );
}
