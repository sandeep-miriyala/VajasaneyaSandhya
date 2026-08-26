import type { Metadata } from "next";
import FestivalsPageClient from "@/components/FestivalsPageClient";

export const metadata: Metadata = {
  title: "పండుగల క్యాలెండర్ | వాజసనేయీ సంధ్యావందనం",
  description: "తెలుగు పండుగలు, ఏకాదశులు, మాస శివరాత్రి, పూర్ణిమ, అమావాస్య తేదీలు మరియు పోస్టర్లు.",
};

export default function FestivalsPage() {
  return <FestivalsPageClient />;
}