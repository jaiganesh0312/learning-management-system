import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
const KEY = 'theme';
const systemQuery = () => window.matchMedia('(prefers-color-scheme: dark)');
const saved = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};

/** Follows the system setting until the person picks a theme. */
export function ThemeProvider({ children }) {
  const [choice, setChoice] = useState(saved);
  const [systemDark, setSystemDark] = useState(() => systemQuery().matches);
  const isDark = choice ? choice === 'dark' : systemDark;

  useEffect(() => {
    const query = systemQuery();
    const update = (e) => setSystemDark(e.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const setDark = (dark) => {
    const next = dark ? 'dark' : 'light';
    try { localStorage.setItem(KEY, next); } catch { /* keeps working for this visit */ }
    setChoice(next);
  };

  return <ThemeContext.Provider value={{ isDark, setDark }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
