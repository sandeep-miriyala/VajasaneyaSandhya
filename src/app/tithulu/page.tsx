import type { Metadata } from "next";
import TithuluPage from "@/components/TithuluPage";

export const metadata: Metadata = {
  title: "మన తిథులు",
  description:
    "పుట్టినరోజు, పెళ్ళిరోజు, పెద్దల స్మరణ తిథులు — తెలుగు తిథి ప్రకారం ఏ సంవత్సరం నుంచైనా తేదీలు, ఫోన్ calendar లోకి గుర్తులు, backup / restore. అన్నీ మీ పరికరంలోనే.",
};

export default function Page() {
  return <TithuluPage />;
}
