import type { Metadata } from "next";
import FamilyPage from "@/components/FamilyPage";

export const metadata: Metadata = {
  title: "కుటుంబం",
  description:
    "ఆబ్దీకం (తద్దినం) తేదీలు 2026–2035 అపరాహ్ణ తిథి నియమంతో, ఫోన్ calendar లోకి గుర్తులు, మీ వివరాల backup / restore — అన్నీ మీ పరికరంలోనే.",
};

export default function KutumbamPage() {
  return <FamilyPage />;
}
