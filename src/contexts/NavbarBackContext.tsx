import { createContext, useContext, useState, type ReactNode } from 'react';

interface NavbarBackConfig {
  showPopover?: boolean;
  onBackToMain?: () => void;
  onBackToHealth?: () => void;
  mainLabel?: string;
  healthLabel?: string;
}

interface NavbarBackContextType {
  backConfig: NavbarBackConfig | null;
  setBackConfig: (config: NavbarBackConfig | null) => void;
}

const NavbarBackContext = createContext<NavbarBackContextType | undefined>(undefined);

export const useNavbarBack = () => {
  const context = useContext(NavbarBackContext);
  if (!context) {
    // Return default values instead of throwing error
    return {
      backConfig: null,
      setBackConfig: () => {}
    };
  }
  return context;
};

export const NavbarBackProvider = ({ children }: { children: ReactNode }) => {
  const [backConfig, setBackConfig] = useState<NavbarBackConfig | null>(null);

  return (
    <NavbarBackContext.Provider value={{ backConfig, setBackConfig }}>
      {children}
    </NavbarBackContext.Provider>
  );
};

