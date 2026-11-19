import type { Metadata } from "next";
import TenYearCalendar from "@/components/TenYearCalendar";

export const metadata: Metadata = {
  title: "10 సంవత్సరాల క్యాలెండర్",
  description:
    "2026–2035 తెలుగు క్యాలెండర్: ప్రతి రోజు సూర్యోదయ తిథి, నక్షత్రం, మాసం, ఏకాదశి, పౌర్ణమి, అమావాస్య — Rust పంచాంగ engine తో, ఫోన్‌లోనే.",
};

export default function CalendarPage() {
  return <TenYearCalendar />;
}
