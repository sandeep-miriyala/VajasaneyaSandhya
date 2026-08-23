"use client";

/**
 * app/chat/page.tsx
 *
 * ఇప్పుడు ChatApp component అన్నీ handle చేస్తుంది.
 * ఈ page అక్కర్లేదు — ChatApp floating icon నుండే chat open అవుతుంది.
 * 
 * కానీ /chat URL కి direct వెళ్తే full page chat చూపిస్తుంది.
 */

import React, { useState, useEffect } from "react";
import ChatApp from "@/components/ChatApp";

export default function ChatPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "var(--bg-main)" }}
    >
      <div className="text-center px-4">
        
        <h1 className="text-xl font-bold text-[var(--text-main)] mb-2">
          వాజసనేయీ సంధ్యావందనం - చాట్ పేజీ  
        </h1>
        <p className="text-sm text-[var(--text-muted)] mb-6">
          కుడి వైపు కింద chat icon click చేయండి.
        </p>
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
          style={{ background: "var(--nav-bg)", color: "var(--text-onNav)" }}
        >
          <span>→</span> కుడి వైపు కింద చూడండి.
        </div>
      </div>
    </div>
  );
}