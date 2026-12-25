'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Lang } from '@/lib/i18n';

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  lang: Lang;
  toggleLang: () => void;
  t: (en: string, bn?: string) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [lang, setLang] = useState<Lang>('en');

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('votebox-theme');
    if (savedTheme === 'dark') {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else if (savedTheme === 'light') {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }

    const savedLang = window.localStorage.getItem('votebox-lang');
    if (savedLang === 'bn' || savedLang === 'en') {
      setLang(savedLang);
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next === 'dark');
      window.localStorage.setItem('votebox-theme', next);
      return next;
    });
  };

  const toggleLang = () => {
    setLang((prev) => {
      const next: Lang = prev === 'en' ? 'bn' : 'en';
      window.localStorage.setItem('votebox-lang', next);
      return next;
    });
  };

  const t = (en: string, bn?: string) => (lang === 'bn' && bn ? bn : en);

  return (
    <AppContext.Provider value={{ theme, toggleTheme, lang, toggleLang, t }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProviders');
  }
  return ctx;
}
