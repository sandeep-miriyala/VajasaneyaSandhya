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
      style={{ background: "#fdf6ee" }}
    >
      <div className="text-center px-4">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ background: "#4e342e" }}
        >
          <span className="text-2xl">🙏</span>
        </div>
        <h1 className="text-xl font-bold text-[#3e2723] mb-2">
          వాజసనేయీ సంధ్యావందనం Chat
        </h1>
        <p className="text-sm text-[#8d6e63] mb-6">
          కుడి వైపు కింద chat icon click చేయండి
        </p>
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
          style={{ background: "#4e342e", color: "#fde68a" }}
        >
          <span>→</span> కుడి వైపు కింద చూడండి
        </div>
      </div>
    </div>
  );
}