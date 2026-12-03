import { useEffect, useState } from 'react';

const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

const storedTheme = () => {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null;
  }
};

export const useTheme = () => {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const followSystem = (event) => {
      if (!storedTheme()) setTheme(event.matches ? 'dark' : 'light');
    };
    systemDark.addEventListener('change', followSystem);
    return () => systemDark.removeEventListener('change', followSystem);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', next);
    } catch {}
    setTheme(next);
  };

  return [theme, toggleTheme];
};
