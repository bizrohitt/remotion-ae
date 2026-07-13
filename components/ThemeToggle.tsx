'use client';

import { useTheme } from '@/components/theme';

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggle } = useTheme();

  if (compact) {
    return (
      <button
        onClick={toggle}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-sm transition-all"
        style={{ color: 'var(--fg-muted)' }}
        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--fg)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--fg-muted)'; }}
      >
        {theme === 'dark' ? '☀' : '☽'}
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200"
      style={{
        background: theme === 'dark' ? 'var(--accent)' : 'var(--bg-muted)',
        border: `1px solid ${theme === 'dark' ? 'var(--accent)' : 'var(--border)'}`,
      }}
    >
      <span
        className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs shadow-sm transition-transform duration-200"
        style={{ transform: theme === 'dark' ? 'translateX(21px)' : 'translateX(3px)' }}
      >
        {theme === 'dark' ? '🌙' : '☀️'}
      </span>
    </button>
  );
}
