'use client';

import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#211e1c' : '#f8f6ef');
}

export function ThemeToggle() {
  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('merge-request-theme', next); } catch { /* The theme still applies for this visit. */ }
  }

  return <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label="Toggle color theme" title="Toggle color theme">
    <Sun className="theme-icon-sun" size={17}/><Moon className="theme-icon-moon" size={17}/>
  </button>;
}
