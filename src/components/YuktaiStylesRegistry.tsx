"use client";

// YuktAI UI styles సర్వర్ HTML తోనే వెళ్లేలా (పేజీ తెరవగానే రూపం సరిగా ఉంటుంది).
import { useState } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { getUiStyles } from "@yuktishaalaa/yuktai/ui";

export default function YuktaiStylesRegistry({ children }: { children: React.ReactNode }) {
  const [sent] = useState(() => new Set<string>());

  useServerInsertedHTML(() => {
    const { css, keys } = getUiStyles(sent);
    keys.forEach((k) => sent.add(k));
    if (!css) return null;
    return <style data-yuktai-ui="" dangerouslySetInnerHTML={{ __html: css }} />;
  });

  return <>{children}</>;
}
