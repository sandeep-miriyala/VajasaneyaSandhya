import type { Metadata } from "next";
import MasaTithiFinder from "@/components/MasaTithiFinder";

export const metadata: Metadata = {
  title: "పండుగల క్యాలెండర్ | వాజసనేయీ సంధ్యావందనం",
  description: "తెలుగు పండుగలు, ఏకాదశులు, మాస శివరాత్రి, పూర్ణిమ, అమావాస్య తేదీలు మరియు పోస్టర్లు.",
};

export default function FestivalsPage() {
  return <MasaTithiFinder />;
}