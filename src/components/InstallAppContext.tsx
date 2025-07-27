'use client';

import React, { createContext, useContext, useState } from 'react';

interface InstallAppContextProps {
  show: boolean;
  triggerPopup: () => void;
  closePopup: () => void;
}

const InstallAppContext = createContext<InstallAppContextProps | undefined>(undefined);

export function InstallAppProvider({ children }: { children: React.ReactNode }) {
  const [show, setShow] = useState(false);

  const triggerPopup = () => setShow(true);
  const closePopup = () => setShow(false);

  return (
    <InstallAppContext.Provider value={{ show, triggerPopup, closePopup }}>
      {children}
    </InstallAppContext.Provider>
  );
}

export function useInstallApp() {
  const context = useContext(InstallAppContext);
  if (!context) throw new Error('useInstallApp must be used within InstallAppProvider');
  return context;
}
