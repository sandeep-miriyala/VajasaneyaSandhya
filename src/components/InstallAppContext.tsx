'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';

/* ===== Types ===== */
type InstallSource = 'navbar' | 'fab' | 'popup' | null;

interface InstallAppContextProps {
  open: boolean;
  source: InstallSource;

  openInstall: (source?: InstallSource) => void;
  closeInstall: () => void;
}

/* ===== Context ===== */
const InstallAppContext = createContext<InstallAppContextProps | undefined>(
  undefined
);

/* ===== Provider ===== */
export function InstallAppProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<InstallSource>(null);

  const openInstall = useCallback((src: InstallSource = 'popup') => {
    setSource(src);
    setOpen(true);
  }, []);

  const closeInstall = useCallback(() => {
    setOpen(false);
    setSource(null);
  }, []);

  return (
    <InstallAppContext.Provider
      value={{
        open,
        source,
        openInstall,
        closeInstall,
      }}
    >
      {children}
    </InstallAppContext.Provider>
  );
}

/* ===== Hook ===== */
export function useInstallApp() {
  const context = useContext(InstallAppContext);
  if (!context) {
    throw new Error('useInstallApp must be used within InstallAppProvider');
  }
  return context;
}
