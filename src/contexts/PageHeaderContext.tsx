import { createContext, useContext, useState, type ReactNode } from 'react';

interface PageHeaderConfig {
  title: string;
  children?: ReactNode; // Custom content for selector/filter area
  rightAction?: ReactNode; // Action button/content on the right side of title
}

interface PageHeaderContextType {
  headerConfig: PageHeaderConfig | null;
  setHeaderConfig: (config: PageHeaderConfig | null) => void;
}

const PageHeaderContext = createContext<PageHeaderContextType | undefined>(undefined);

export const usePageHeader = () => {
  const context = useContext(PageHeaderContext);
  if (!context) {
    throw new Error('usePageHeader must be used within PageHeaderProvider');
  }
  return context;
};

export const PageHeaderProvider = ({ children }: { children: ReactNode }) => {
  const [headerConfig, setHeaderConfig] = useState<PageHeaderConfig | null>(null);

  return (
    <PageHeaderContext.Provider value={{ headerConfig, setHeaderConfig }}>
      {children}
    </PageHeaderContext.Provider>
  );
};

