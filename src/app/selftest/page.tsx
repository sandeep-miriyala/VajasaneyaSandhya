"use client";

import React from "react";
import NavBar from "@/components/NavBar";
import { SelfTestButton } from "@/components/SelfTestButton";

export default function SelfTestPage() {
  return (
    <>
      <NavBar />
      <main className="min-h-screen p-4 max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">సైట్ స్వీయ పరీక్ష</h1>
        <SelfTestButton />
      </main>
    </>
  );
}
