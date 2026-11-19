"use client";

// పేజీ మొత్తానికి: PDF డౌన్‌లోడ్ + WhatsApp / Telegram / ఇతర షేర్ (పేజీ link తో)
import React, { useEffect, useState } from "react";
import { downloadBlocksPdf } from "@/lib/pdf/downloadBlocksPdf";

type Props = {
  containerRef: React.RefObject<HTMLDivElement | null>;
  title: string;
  /** ఈ పేజీకి ప్రత్యేక text PDF (ఉదా: నామావళి పట్టిక). లేకపోతే పేజీ text నుంచి. */
  textPdf?: () => Promise<void>;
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

export default function PageActionsBar({ containerRef, title, textPdf }: Props) {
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
      const name = title.split("|")[0].trim();
      // 1) Typst (Rust/WASM): select చేయగల తెలుగు text PDF
      // 2) కుదరకపోతే (offline, స్వర చిహ్నాలు, పాత browser): చిత్ర PDF
      let done = false;
      try {
        const typst = await import("@/lib/pdf/typstPdf");
        if (textPdf) {
          await textPdf();
          done = true;
        } else {
          done = await typst.blocksTextPdf(blocks, name);
        }
      } catch (e) {
        console.warn("Text PDF కుదరలేదు, చిత్ర PDF కి మారుతున్నాం:", e);
      }
      if (!done) await downloadBlocksPdf(blocks, name);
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
          style={{ ...btn, background: "#075E54" }}
        >
          WhatsApp
        </a>
        <a
          href={`https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(title)}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...btn, background: "#0369A1" }}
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
