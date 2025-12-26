import { createContext, useContext, useState, ReactNode } from 'react';
import { ModuleId } from '../types/navigation';

interface NavigationContextType {
  currentModule: ModuleId;
  setCurrentModule: (module: ModuleId) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [currentModule, setCurrentModule] = useState<ModuleId>('dashboard');

  const value = {
    currentModule,
    setCurrentModule,
  };

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}
