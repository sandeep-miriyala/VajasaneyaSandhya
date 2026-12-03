import { permanentRedirect } from "next/navigation";

// పాత పేరు "కుటుంబం" — ఇప్పుడు "మన తిథులు" (/tithulu). పాత links, bookmarks పని చేస్తూనే ఉంటాయి.
export default function KutumbamPage() {
  permanentRedirect("/tithulu");
}
