"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

type IntroState = { ready: boolean; complete: () => void };

const IntroContext = createContext<IntroState>({ ready: true, complete: () => {} });

export function IntroProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Abertura já exibida nesta sessão (ou movimento reduzido): libera a página imediatamente.
    if (document.documentElement.classList.contains("intro-seen")) setReady(true);
  }, []);

  const complete = useCallback(() => setReady(true), []);
  return <IntroContext.Provider value={{ ready, complete }}>{children}</IntroContext.Provider>;
}

export const useIntro = () => useContext(IntroContext);
