// src/app/rishis/page.tsx

import type { Metadata } from "next";
import RishisPage from "@/components/RishisPage";

export const metadata: Metadata = {
  title: "మంత్ర ద్రష్ట ఋషులు | వాజసనేయీ సంధ్యావందనం",
  description:
    "వాజసనేయీ సంధ్యావందనంలోని మంత్ర ద్రష్ట ఋషులు, మంత్రాలు, ఆచారాలు మరియు వినియోగ వివరాలు.",
};

export default function RishisPageRoute() {
  return <RishisPage />;
}