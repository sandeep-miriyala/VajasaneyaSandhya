import type { Metadata } from "next";
import PracticeTracker from '@/components/PracticeTracker';

export const metadata: Metadata = {
  title: "సాధన ట్రాకర్",
  description: "రోజువారీ సంధ్యావందనం, జపాల లెక్క, సాధన చిత్రాలు — మీ పరికరంలోనే.",
};

export default function PracticeTrackerPage() {
  return (
    <div className="p-4 min-h-screen bg-[var(--bg-subtle)] flex flex-col items-center">
      <PracticeTracker />
    </div>
  );
}
