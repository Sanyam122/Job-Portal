import { useState, useEffect } from 'react';
import { ThemeContext } from './ThemeContext';

const initTheme = () => {
  const root = document.documentElement;
  root.classList.remove('light');
  root.classList.add('dark');
  localStorage.setItem('job-portal-theme', 'dark');
  return true;
};

export const ThemeProvider = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState(() => {
    if (typeof window !== 'undefined') {
      return initTheme();
    }
    return false;
  });

  useEffect(() => {
    if (!isInitialized) {
      setIsInitialized(initTheme());
    }
  }, [isInitialized]);

  return (
    <ThemeContext.Provider value={{ theme: 'dark', toggleTheme: () => {}, isInitialized }}>
      {children}
    </ThemeContext.Provider>
  );
};