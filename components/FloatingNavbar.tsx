'use client';

import { useState, useEffect } from 'react';
import { AnimatedLogo } from '@/components/AnimatedLogo';
import { useTheme } from '@/components/theme';

export function FloatingNavbar({ onGetStarted }: { onGetStarted: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const spawnTendrils = (e: React.MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const count = 8;
    for (let i = 0; i < count; i++) {
      const t = document.createElement('span');
      t.className = 'tendril';
      const angle = (i / count) * 360 + (Math.random() - 0.5) * 40;
      const dist = 20 + Math.random() * 30;
      const tx = Math.cos((angle * Math.PI) / 180) * dist;
      const ty = Math.sin((angle * Math.PI) / 180) * dist;
      const size = 4 + Math.random() * 4;
      t.style.cssText = `width:${size}px;height:${size}px;left:${cx - size / 2}px;top:${cy - size / 2}px;--tx:${tx}px;--ty:${ty}px;`;
      el.appendChild(t);
      setTimeout(() => t.remove(), 500);
    }
  };

  return (
    <header className="fixed top-8 left-0 right-0 z-50 flex justify-center anim-fade-up">
      <div
        className="flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          width: scrolled ? 'min(720px, 90vw)' : '100%',
          height: scrolled ? '56px' : '64px',
          marginTop: scrolled ? '16px' : '0',
          padding: scrolled ? '0 20px' : '0 32px',
          borderRadius: scrolled ? '9999px' : '0',
          background: scrolled
            ? 'color-mix(in srgb, var(--bg) 75%, transparent)'
            : 'transparent',
          backdropFilter: scrolled ? 'blur(24px) saturate(2)' : 'none',
          border: scrolled ? '1px solid var(--border)' : '1px solid transparent',
          boxShadow: scrolled
            ? '0 8px 40px -8px rgba(0,0,0,0.15), 0 0 0 1px color-mix(in srgb, var(--accent) 5%, transparent)'
            : 'none',
        }}
      >
        {/* Logo */}
        <a href="/" className="flex items-center gap-2 shrink-0">
          <AnimatedLogo size={scrolled ? 'h-5 w-5' : 'h-6 w-6'} color={theme === 'dark' ? '#ffffff' : (scrolled ? '#000000' : '#ffffff')} />
          <div className="flex items-center overflow-hidden">
            <span
              className="text-lg font-bold whitespace-nowrap transition-all duration-500"
              style={{
                color: '#ffffff',
                width: scrolled ? '0' : 'auto',
                opacity: scrolled ? 0 : 1,
                marginRight: scrolled ? '0' : '4px',
              }}
            >
              Remotion
            </span>
            <span className="text-lg font-bold" style={{ color: 'var(--accent)' }}>
              {scrolled ? 'RAE' : 'AE'}
            </span>
          </div>
        </a>

        {/* Nav Links */}
        <nav className="hidden items-center gap-1 md:flex">
          {['Features', 'Templates'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="relative overflow-hidden px-3 py-1.5 text-sm transition-all rounded-full active:scale-95"
              style={{ color: 'var(--fg-muted)', transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }}
              onClick={spawnTendrils}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--fg)';
                e.currentTarget.style.background = 'var(--bg-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--fg-muted)';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              {item}
            </a>
          ))}
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggle}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm transition-all duration-300"
            style={{
              color: 'var(--fg-muted)',
              background: 'transparent',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--bg-hover)';
              e.currentTarget.style.color = 'var(--fg)';
              e.currentTarget.style.transform = 'rotate(30deg) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--fg-muted)';
              e.currentTarget.style.transform = 'rotate(0deg) scale(1)';
            }}
          >
            {theme === 'dark' ? '☀' : '☽'}
          </button>

          <button
            onClick={(e) => { spawnTendrils(e); onGetStarted(); }}
            className="relative overflow-hidden inline-flex items-center justify-center gap-1.5 font-medium transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95"
            style={{
              height: '36px',
              padding: scrolled ? '0 20px' : '0 24px',
              fontSize: '13px',
              borderRadius: '9999px',
              background: scrolled ? 'var(--accent)' : 'transparent',
              color: scrolled ? 'white' : 'var(--accent)',
              border: scrolled ? '1px solid var(--accent)' : '1px solid var(--border)',
              boxShadow: scrolled ? '0 4px 16px -4px var(--accent-glow)' : 'none',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 6px 20px -4px var(--accent-glow)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = scrolled ? '0 4px 16px -4px var(--accent-glow)' : 'none';
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
              <path d="M20 3v4" />
              <path d="M22 5h-4" />
            </svg>
            {scrolled ? 'Start' : 'Get Started'}
          </button>
        </div>
      </div>
    </header>
  );
}
