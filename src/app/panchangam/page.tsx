import type { Metadata } from "next";
import PanchangamMonth from "@/components/PanchangamMonth";

export const metadata: Metadata = {
  title: "పంచాంగం | వాజసనేయీ సంధ్యావందనం",
  description:
    "తెలుగు పంచాంగం నెల క్యాలెండర్: ప్రతి రోజు తిథి, నక్షత్రం, యోగం, కరణం, సూర్యోదయం, రాహుకాలం, వర్జ్యం, అమృతకాలం, పండుగలు — మీ ఊరి సూర్యోదయం ప్రకారం. పంచాంగం ఎలా లెక్కిస్తారో గైడ్ కూడా.",
};

export default function PanchangamPage() {
  return <PanchangamMonth />;
}
