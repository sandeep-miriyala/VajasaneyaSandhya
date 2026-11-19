"use client";

import { useEffect } from "react";

// Deploy సమయం (next.config.js) — ప్రతి కొత్త deploy కి కొత్త service worker
const VERSION = process.env.NEXT_PUBLIC_BUILD_TIME ?? "v1";

export default function SWRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    // పేజీని ఎప్పుడూ బలవంతంగా reload చేయం: చదువుతున్నప్పుడు పేజీ మళ్ళీ తెరుచుకోవడం (నివేదించిన
    // "దానంతట అదే refresh" bug) కంటే, కొత్త version తర్వాతి సారి తెరిచినప్పుడు రావడమే మంచిది.
    // (ముందు: మొదటి visit లోనే ఒకసారి, ప్రతి కొత్త deploy కి మళ్ళీ reload అయ్యేది.)
    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register(`/sw.js?v=${encodeURIComponent(VERSION)}`, {
          updateViaCache: "none",
        });

        // ప్రతి 30 నిమిషాలకు కొత్త version ఉందేమో చూడడం (తెచ్చి పెట్టుకుంటుంది, పేజీని reload చేయదు)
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
