"use client";

// పేజీ మొత్తానికి: PDF డౌన్‌లోడ్ + WhatsApp / Telegram / ఇతర షేర్ (పేజీ link తో)
import React, { useEffect, useState } from "react";
import { downloadBlocksPdf } from "@/lib/pdf/downloadBlocksPdf";

type Props = {
  containerRef: React.RefObject<HTMLDivElement | null>;
  title: string;
};

const btn: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: ".35rem",
  padding: ".5rem .95rem",
  borderRadius: 999,
  border: "none",
  color: "#fff",
  fontWeight: 700,
  fontSize: ".85rem",
  cursor: "pointer",
  textDecoration: "none",
};

export default function PageActionsBar({ containerRef, title }: Props) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [pageUrl, setPageUrl] = useState("");
  useEffect(() => setPageUrl(window.location.href), []);
  const shareText = `${title}\n${pageUrl}`;

  const onPdf = async () => {
    const root = containerRef.current;
    if (!root) return;
    setBusy(true);
    setMsg("PDF తయారవుతోంది…");
    try {
      const blocks = Array.from(root.querySelectorAll<HTMLElement>("[data-pdf-block]"));
      await downloadBlocksPdf(blocks, title.split("|")[0].trim());
      setMsg(null);
    } catch (e) {
      console.error("PDF failed:", e);
      setMsg("PDF డౌన్‌లోడ్ విఫలమైంది. మళ్ళీ ప్రయత్నించండి.");
    } finally {
      setBusy(false);
    }
  };

  const onNativeShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title, text: title, url: pageUrl });
      } else {
        await navigator.clipboard.writeText(pageUrl);
        setMsg("Link copy అయింది.");
        setTimeout(() => setMsg(null), 2500);
      }
    } catch {
      /* user cancelled */
    }
  };

  return (
    <div data-pdf-ignore style={{ margin: "0 0 1.5rem", textAlign: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem", justifyContent: "center" }}>
        <button type="button" onClick={onPdf} disabled={busy} style={{ ...btn, background: "#7A1F1F", opacity: busy ? 0.6 : 1 }}>
          📄 {busy ? "తయారవుతోంది…" : "PDF డౌన్‌లోడ్"}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...btn, background: "#128C7E" }}
        >
          WhatsApp
        </a>
        <a
          href={`https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(title)}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...btn, background: "#0088CC" }}
        >
          Telegram
        </a>
        <button type="button" onClick={onNativeShare} style={{ ...btn, background: "#4338CA" }}>
          🔗 షేర్
        </button>
      </div>
      {msg && (
        <p role="status" style={{ margin: ".5rem 0 0", fontSize: ".85rem", color: "#555" }}>
          {msg}
        </p>
      )}
    </div>
  );
}
