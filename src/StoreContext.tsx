import { createContext, useContext, ReactNode, useEffect, useState } from 'react';
import { useShelfieStore } from './store';
import { initAuth } from './lib/auth';

type StoreType = ReturnType<typeof useShelfieStore>;

const StoreContext = createContext<StoreType | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const store = useShelfieStore();
  const [authInitialized, setAuthInitialized] = useState(false);

  useEffect(() => {
    const unsubscribe = initAuth(
      () => setAuthInitialized(true),
      () => setAuthInitialized(true)
    );
    return () => unsubscribe();
  }, []);

  if (!authInitialized) return null; // Or a loading spinner

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
}
