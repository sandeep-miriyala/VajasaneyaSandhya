// app/festivals/page.tsx
//
// Server Component specifically so it CAN export metadata — same
// pattern used for /panchangamu earlier, since metadata only works in
// Server Components and FestivalsPageClient needs "use client" for its
// hooks/state.

import type { Metadata } from "next";
import FestivalsPageClient from "@/components/FestivalsPageClient";

export const metadata: Metadata = {
  title: "పండుగల క్యాలెండర్",
  description: "ఈ సంవత్సరం పండుగలు, మాస శివరాత్రి, పూర్ణిమ, అమావాస్య — రాబోయే తేదీలు మరియు పోస్టర్లు.",
};

export default function FestivalsPage() {
  return <FestivalsPageClient />;
}