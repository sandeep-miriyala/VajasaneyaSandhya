// src/selfTest.ts
export type SelfTestStatus = "pass" | "fail";

export type SelfTestItem = {
  id: string;
  label: string;
  status: SelfTestStatus;
  details?: string;
  children?: SelfTestItem[];
};

async function testUrl(id: string, label: string, url: string): Promise<SelfTestItem> {
  try {
    const res = await fetch(url, { method: "GET" });
    if (res.ok) {
      return { id, label, status: "pass" };
    }
    return {
      id,
      label,
      status: "fail",
      details: `Status ${res.status}`,
    };
  } catch (e: any) {
    return {
      id,
      label,
      status: "fail",
      details: String(e),
    };
  }
}

export async function runMenuSelfTests(
  ritualKeys: string[]
): Promise<SelfTestItem[]> {
  const results: SelfTestItem[] = [];

  /* -------- ఆరంభం -------- */
  const homeTests: SelfTestItem[] = [];

  homeTests.push(
    await testUrl(
      "home-page",
      "హోమ్ పేజీ లోడ్ అవుతుందా? (/)",
      "/"
    )
  );

  homeTests.push({
    id: "theme-toggle",
    label: "థీమ్ మార్పు బటన్ కనిపిస్తుందా?",
    status: !!document.querySelector("[aria-label*='థీమ్']") ? "pass" : "fail",
    details: !!document.querySelector("[aria-label*='థీమ్']")
      ? undefined
      : "థీమ్ టోగుల్ బటన్ కనబడలేదు",
  });

  results.push({
    id: "aarambham",
    label: "ఆరంభం మెనూ",
    status: homeTests.every(t => t.status === "pass") ? "pass" : "fail",
    children: homeTests,
  });

  /* -------- మీవి -------- */
  const yourTests: SelfTestItem[] = [];

  yourTests.push(
    await testUrl(
      "pravarform",
      "ప్రవర ఫారం పేజీ (/pravarform)",
      "/pravarform"
    )
  );

  yourTests.push(
    await testUrl(
      "panchangamu",
      "పంచాంగము పేజీ (/panchangamu)",
      "/panchangamu"
    )
  );

  yourTests.push(
    await testUrl(
      "practicetracker",
      "అనుష్ఠానం పేజీ (/practicetracker)",
      "/practicetracker"
    )
  );

  yourTests.push(
    await testUrl(
      "kshetrasankalpa",
      "క్షేత్రసంకల్ప పేజీ (/kshetrasankalpa)",
      "/kshetrasankalpa"
    )
  );

  results.push({
    id: "your-menu",
    label: "మీవి మెనూ",
    status: yourTests.every(t => t.status === "pass") ? "pass" : "fail",
    children: yourTests,
  });

  /* -------- సంధ్యావందనం -------- */
  const ritualsTests: SelfTestItem[] = [];
  const sampleKeys = ritualKeys.slice(0, 5);

  for (const key of sampleKeys) {
    ritualsTests.push(
      await testUrl(
        `ritual-${key}`,
        `సంధ్యావందనం విభాగం /ritualsMantras/${key}`,
        `/ritualsMantras/${key}`
      )
    );
  }

  results.push({
    id: "rituals-menu",
    label: "సంధ్యావందనం మెనూ",
    status: ritualsTests.every(t => t.status === "pass") ? "pass" : "fail",
    children: ritualsTests,
  });

  return results;
}
// src/components/SelfTestButton.tsx