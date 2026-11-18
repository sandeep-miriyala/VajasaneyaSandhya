"use client";

import { useState, useEffect, useCallback } from "react";
import { Fab } from "@yuktishaalaa/yuktai/ui";
import { Zoom } from "@yuktishaalaa/yuktai/ui";
import { KeyboardArrowUp as KeyboardArrowUpIcon } from "../lib/yuktai-icons";

const SCROLL_THRESHOLD = 300;

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleScroll = () => {
      setVisible(window.scrollY > SCROLL_THRESHOLD);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    const prefersReducedMotion =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, []);

  return (
    <Zoom in={visible} unmountOnExit>
      <Fab
        color="primary"
        size="medium"
        onClick={scrollToTop}
        className="fab-scroll-top"
        aria-label="పైకి వెళ్ళండి"
        sx={{
          position: "fixed",
          bottom: 96,      // ✅ moved UP (was 24)
          right: 24,
          zIndex: 1200,    // ✅ slightly lower than Install FAB
        }}
      >
        <KeyboardArrowUpIcon />
      </Fab>
    </Zoom>
  );
}
