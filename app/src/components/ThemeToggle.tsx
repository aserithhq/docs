'use client';

import React, { useEffect, useState } from 'react';
import { MdBrightnessAuto, MdDarkMode, MdLightMode } from 'react-icons/md';

type ThemePref = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'aserith-docs-theme';
const CYCLE: ThemePref[] = ['system', 'light', 'dark'];
const LABELS: Record<ThemePref, string> = {
  system: 'Theme: System (click for Light)',
  light: 'Theme: Light (click for Dark)',
  dark: 'Theme: Dark (click for System)',
};

function applyTheme(pref: ThemePref) {
  const root = document.documentElement;
  if (pref === 'system') {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = pref;
  }
  const isLight =
    pref === 'light' ||
    (pref === 'system' && window.matchMedia('(prefers-color-scheme: light)').matches);
  root.style.colorScheme = isLight ? 'light' : 'dark';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isLight ? '#f6f7fb' : '#07080e');
}

export default function ThemeToggle() {
  const [pref, setPref] = useState<ThemePref>('system');

  useEffect(() => {
    let saved: ThemePref = 'system';
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === 'light' || raw === 'dark') saved = raw;
    } catch {
      /* ignore */
    }
    setPref(saved);
    applyTheme(saved);

    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => {
      try {
        if (!window.localStorage.getItem(STORAGE_KEY)) applyTheme('system');
      } catch {
        applyTheme('system');
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const cycle = () => {
    const next = CYCLE[(CYCLE.indexOf(pref) + 1) % CYCLE.length];
    setPref(next);
    try {
      if (next === 'system') window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    applyTheme(next);
  };

  const Icon = pref === 'light' ? MdLightMode : pref === 'dark' ? MdDarkMode : MdBrightnessAuto;

  return (
    <button
      type="button"
      className="ds-icon-btn ds-theme-btn"
      onClick={cycle}
      aria-label={LABELS[pref]}
      title={LABELS[pref]}
    >
      <Icon size={17} aria-hidden />
    </button>
  );
}
