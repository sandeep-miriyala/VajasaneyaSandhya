"use client";

// TanStack Query provider:
// • cache ఈ పరికరంలోనే (localStorage) 7 రోజులు — net లేకున్నా నిన్నటి data
// • 2 సార్లు మళ్ళీ ప్రయత్నం, window తిరిగి తెరిస్తే refresh
// • అర్ధరాత్రి దాటగానే "నేటి" data మళ్ళీ తెస్తుంది
// • App తెరవగానే నేటి గీతా శ్లోకం ముందే తెచ్చుకుంటుంది (prefetch)
import { useEffect, useState } from "react";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { dailyGeetaQuery } from "@/lib/query/queries";
import { loadPanchangWasm } from "@/lib/panchang/wasm";

const WEEK = 7 * 24 * 60 * 60 * 1000;

function makeClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        gcTime: WEEK,
        retry: 2,
        networkMode: "offlineFirst",
        refetchOnWindowFocus: true,
      },
    },
  });
}

const noopStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

function safeStorage(): Storage | typeof noopStorage {
  try {
    const k = "__vs_q__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    return window.localStorage;
  } catch {
    return noopStorage;
  }
}

function msToMidnight(): number {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
  return next.getTime() - now.getTime();
}

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(makeClient);
  const [persister] = useState(() =>
    createSyncStoragePersister({
      storage: typeof window === "undefined" ? noopStorage : safeStorage(),
      key: "vs-query-cache",
      throttleTime: 1000,
    }),
  );

  useEffect(() => {
    // Rust/WASM పంచాంగ engine ని ముందే load చేయడం
    void loadPanchangWasm();
    // నేటి గీతా శ్లోకం prefetch
    void client.prefetchQuery(dailyGeetaQuery());

    // అర్ధరాత్రి refresh
    let t = 0;
    const arm = () => {
      t = window.setTimeout(() => {
        void client.invalidateQueries({ queryKey: ["daily"] });
        void client.prefetchQuery(dailyGeetaQuery());
        arm();
      }, msToMidnight());
    };
    arm();
    return () => window.clearTimeout(t);
  }, [client]);

  return (
    <PersistQueryClientProvider
      client={client}
      persistOptions={{ persister, maxAge: WEEK, buster: "vs-1" }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
