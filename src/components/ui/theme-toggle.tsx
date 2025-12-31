import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";

type ThemeMode = 'light' | 'dark' | 'system';

const ThemeToggle = () => {
  // Initialize state from localStorage immediately to avoid race condition
  const getInitialTheme = (): ThemeMode => {
    if (typeof window === 'undefined') return 'light';
    const savedTheme = localStorage.getItem('theme') as ThemeMode | null;
    if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
      return savedTheme;
    }
    return 'light';
  };

  const [themeMode, setThemeMode] = useState<ThemeMode>(getInitialTheme);
  const [systemPreference, setSystemPreference] = useState<'light' | 'dark'>('light');
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize system preference and apply theme on mount
  useEffect(() => {
    // Get system preference
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const prefersDark = mediaQuery.matches;
    setSystemPreference(prefersDark ? 'dark' : 'light');
    
    // Get initial theme from localStorage (use saved value, not state to avoid race condition)
    const savedTheme = localStorage.getItem('theme') as ThemeMode | null;
    const initialMode = (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') 
      ? savedTheme 
      : 'light';
    
    // Apply initial theme
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    if (initialMode === 'system') {
      root.classList.add(prefersDark ? 'dark' : 'light');
    } else {
      root.classList.add(initialMode);
    }
    
    setIsInitialized(true);
  }, []);

  // Listen for system preference changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      const newPreference = e.matches ? 'dark' : 'light';
      setSystemPreference(newPreference);
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, []);

  // Handle theme mode changes - save to localStorage (only after initialization)
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('theme', themeMode);
    }
  }, [themeMode, isInitialized]);

  // Apply theme to DOM based on current mode and system preference
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    
    if (themeMode === 'system') {
      root.classList.add(systemPreference);
    } else {
      root.classList.add(themeMode);
    }
  }, [themeMode, systemPreference]);

  const toggleTheme = () => {
    setThemeMode(prev => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'system';
      return 'light';
    });
  };

  const getCurrentIcon = () => {
    if (themeMode === 'system') {
      return <Monitor className="h-full w-full" />;
    }
    return themeMode === 'dark' ? (
      <Moon className="h-full w-full" />
    ) : (
      <Sun className="h-full w-full" />
    );
  };

  return (
    <div className="fixed bottom-4 right-2 z-50">
      <button
        onClick={toggleTheme}
        className={cn(
          "relative h-10 w-10 rounded-full border border-border bg-background p-2",
          "hover:bg-accent hover:text-accent-foreground",
          "transition-all duration-300 ease-in-out",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        )}
      >
        <div className="relative h-full w-full">
          {getCurrentIcon()}
        </div>
      </button>
    </div>
  );
};

export default ThemeToggle; 