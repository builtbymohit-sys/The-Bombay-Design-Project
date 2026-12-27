import { createContext, useContext } from 'react';

interface SiteContextValue {
  ready: boolean;
  setReady: (v: boolean) => void;
}

export const SiteContext = createContext<SiteContextValue>({ ready: false, setReady: () => {} });

export const useSite = () => useContext(SiteContext);
