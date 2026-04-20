"use client";
// components/YuktaiClient.tsx
import { YuktAIWrapper } from "@yuktishaalaa/yuktai";

export default function YuktaiClient({ children }: { children: React.ReactNode }) {
  return (
    <YuktAIWrapper position="left">
      {children}
    </YuktAIWrapper>
  );
}