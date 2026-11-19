"use client";

import { useEffect } from "react";

// Deploy సమయం (next.config.js) — ప్రతి కొత్త deploy కి కొత్త service worker
const VERSION = process.env.NEXT_PUBLIC_BUILD_TIME ?? "v1";

export default function SWRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    // మొదటిసారి వచ్చినవారికి ఇప్పటికే తాజా పేజీ ఉంది: reload అవసరం లేదు.
    // (ముందు మొదటి visit లోనే పేజీ రెండుసార్లు load అయ్యేది — నెమ్మదికి ఇదే ముఖ్య కారణం.)
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloaded = false;

    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register(`/sw.js?v=${encodeURIComponent(VERSION)}`, {
          updateViaCache: "none",
        });

        // కొత్త deploy వచ్చినప్పుడు మాత్రమే (ఇంతకుముందు పాత worker ఉంటే) ఒక్కసారి reload
        navigator.serviceWorker.addEventListener("message", (event) => {
          if (event.data?.type === "SW_UPDATED" && hadController && !reloaded) {
            reloaded = true;
            window.location.reload();
          }
        });

        // ప్రతి 30 నిమిషాలకు కొత్త version ఉందేమో చూడడం
        setInterval(() => reg.update(), 30 * 60 * 1000);
      } catch (err) {
        console.error("SW నమోదు కాలేదు", err);
      }
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);

  return null;
}
