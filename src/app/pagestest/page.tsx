"use client";

import React from "react";
import NavBar from "@/components/NavBar";

export default function PagesTestPage() {
  return (
    <>
      <NavBar />
      <main className="min-h-screen p-4 max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Pages Test</h1>
        <p className="mb-2">
          ఇది ఒక టెస్ట్ పేజీ. పై మెనూలలో ఆరంభం, మీవి, సంధ్యావందనం అన్ని ఇక్కడ కూడా పని
          చేస్తున్నాయా అని చూసుకోవచ్చు.
        </p>
      </main>
    </>
  );
}
