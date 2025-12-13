"use client";

import React, { createContext, useContext, useState } from "react";

interface InstallAppContextProps {
  open: boolean;
  openInstall: (canInstall: boolean) => void;
  closeInstall: () => void;
}

const InstallAppContext = createContext<InstallAppContextProps | undefined>(
  undefined
);

export function InstallAppProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  // ✅ ONLY open if install is allowed
  const openInstall = (canInstall: boolean) => {
    if (!canInstall) return;
    setOpen(true);
  };

  const closeInstall = () => setOpen(false);

  return (
    <InstallAppContext.Provider value={{ open, openInstall, closeInstall }}>
      {children}
    </InstallAppContext.Provider>
  );
}

export function useInstallApp() {
  const context = useContext(InstallAppContext);
  if (!context) {
    throw new Error("useInstallApp must be used within InstallAppProvider");
  }
  return context;
}
