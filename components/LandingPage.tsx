'use client';

import { type ReactNode } from 'react';
import { useTheme } from '@/components/theme';
import { FloatingNavbar } from '@/components/FloatingNavbar';
import { AnimatedLogo } from '@/components/AnimatedLogo';
import { useHeroParallax } from '@/hooks/useHeroParallax';
import { AiGenerationIcon, LivePreviewIcon, TemplateLibIcon, VideoExportIcon, CustomStyleIcon, BlazingFastIcon } from '@/components/AnimatedIcons';

const FEATURES: { icon: ReactNode; title: string; desc: string }[] = [
  { icon: <AiGenerationIcon />, title: 'AI Generation', desc: 'Describe your vision in natural language. AI creates stunning motion graphics with perfect timing and easing.' },
  { icon: <LivePreviewIcon />, title: 'Live Preview', desc: 'See your animations play back in real-time. No rendering wait — iterate instantly with full playback controls.' },
  { icon: <TemplateLibIcon />, title: 'Template Library', desc: 'Start with professionally designed templates. Kinetic typography, cinematic intros, minimal slides, and more.' },
  { icon: <VideoExportIcon />, title: 'Video Export', desc: 'Export to MP4 and WebM. Production-ready output at up to 4K resolution with crystal clear quality.' },
  { icon: <CustomStyleIcon />, title: 'Custom Styling', desc: 'Full control over colors, fonts, timing, and easing. Every element is infinitely customizable.' },
  { icon: <BlazingFastIcon />, title: 'Blazing Fast', desc: 'Browser-native rendering with no server dependency. Your creations stay private and render instantly.' },
];

const SUGGESTIONS = [
  'YouTube intro with kinetic typography',
  'Cinematic brand reveal',
  'Minimal product showcase',
];

export function LandingPage({ onGetStarted }: { onGetStarted: () => void }) {
  const { theme } = useTheme();
  const {
    morphProgress, morphComplete,
    heroScale, heroTranslateX, heroRadius, heroShadow,
    gridOpacity, bracketsOpacity, timelineOpacity,
    aeTextSize, heroScrollY,
  } = useHeroParallax();

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      <FloatingNavbar onGetStarted={onGetStarted} />

      <main className="flex-1">
        {/* Utility Bar - below navbar */}
        <div
          className="relative z-40 flex items-center justify-between px-6 h-8 text-[11px] font-mono anim-fade-up-d1"
          style={{
            background: '#0a0a0a',
            opacity: 0,
          }}
        >
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
            <span style={{ color: '#ffffff' }}>REMOTION AE</span>
          </div>
          <div className="flex items-center gap-4">
            <span style={{ color: 'var(--fg-faint)' }}>SCENE-01</span>
            <span style={{ color: 'var(--fg-faint)' }}>1920×1080</span>
            <span style={{ color: 'var(--fg-faint)' }}>30fps</span>
            <span style={{ color: 'var(--fg-faint)' }}>5.0s</span>
          </div>
        </div>

        {/* Spacer to maintain scroll distance for morph */}
        <div style={{ height: '100vh' }} />

        {/* Content section — text only, hero card is fixed overlay */}
        <section className="relative py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row gap-10 items-center lg:items-start">

              {/* Text — left side */}
              <div className="flex-1 text-center lg:text-left">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium mx-auto lg:mx-0 anim-fade-up-d1" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', opacity: 0 }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/></svg>
                  AI-Powered
                </span>

                <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight md:text-5xl lg:text-6xl anim-fade-up-d2" style={{ color: 'var(--fg)', letterSpacing: '-0.03em', opacity: 0 }}>
                  Create World-Class<br />Motion Graphics
                </h1>

                <p className="mt-6 max-w-lg mx-auto lg:mx-0 text-lg anim-fade-up-d3" style={{ color: 'var(--fg-muted)', opacity: 0 }}>
                  Describe your vision. AI generates stunning animations. Edit, preview, and export — all in your browser.
                </p>

                <form className="mt-8 max-w-lg mx-auto lg:mx-0 flex flex-col gap-3 anim-fade-up-d3" onSubmit={(e) => { e.preventDefault(); onGetStarted(); }} style={{ opacity: 0 }}>
                  <div className="flex items-center rounded-xl p-1" style={{ border: '1px solid var(--border)', background: 'var(--bg-alt)' }}>
                    <input
                      type="text"
                      placeholder="Describe your animation..."
                      className="flex-1 bg-transparent px-3 py-2 text-sm outline-none"
                      style={{ color: 'var(--fg)' }}
                    />
                    <button
                      type="submit"
                      className="inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-white transition-all"
                      style={{ background: 'var(--accent)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-hover)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--accent)'; }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/></svg>
                      Generate
                    </button>
                  </div>
                  <div className="flex flex-wrap justify-center lg:justify-start gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className="rounded-full px-3 py-1 text-xs transition-colors"
                        style={{ border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--fg-muted)' }}
                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'color-mix(in srgb, var(--accent) 40%, transparent)'; e.currentTarget.style.color = 'var(--fg)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--fg-muted)'; }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </form>
              </div>

              {/* Spacer for card on large screens — card is a fixed overlay, this reserves space */}
              <div className="hidden lg:block flex-shrink-0" style={{ width: 'min(480px, 40vw)', height: 'min(300px, 50vh)' }} />

            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="relative overflow-hidden py-24">
          <div className="pointer-events-none absolute -left-32 top-1/4 h-80 w-80 rounded-full blur-3xl mesh-blob-2" style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--accent) 8%, transparent) 0%, transparent 70%)' }} />
          <div className="pointer-events-none absolute -right-32 bottom-1/4 h-80 w-80 rounded-full blur-3xl mesh-blob-3" style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--accent) 6%, transparent) 0%, transparent 70%)' }} />

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-16 text-center anim-fade-up" style={{ opacity: 0 }}>
              <h2 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>Everything you need</h2>
              <p className="mx-auto mt-4 max-w-xl" style={{ color: 'var(--fg-muted)' }}>From concept to export, Remotion AE handles the entire motion graphics pipeline.</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f, i) => (
                <div
                  key={f.title}
                  className={`rounded-xl p-6 transition-colors anim-fade-up-d${i + 1}`}
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-alt)', opacity: 0 }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'color-mix(in srgb, var(--border) 80%, transparent)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg text-lg" style={{ background: 'var(--bg)', color: 'var(--accent)' }}>
                    {f.icon}
                  </div>
                  <h3 className="text-lg font-semibold" style={{ color: 'var(--fg)' }}>{f.title}</h3>
                  <p className="mt-2 text-sm" style={{ color: 'var(--fg-muted)' }}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden py-24">
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, var(--bg), var(--bg-alt))' }} />
          {/* Floating dots */}
          <div className="absolute left-[15%] top-[30%] h-2 w-2 rounded-full anim-dot-pop" style={{ background: 'color-mix(in srgb, var(--accent) 30%, transparent)', opacity: 0 }} />
          <div className="absolute left-[80%] top-[25%] h-1.5 w-1.5 rounded-full anim-dot-pop" style={{ background: 'color-mix(in srgb, var(--accent) 20%, transparent)', opacity: 0, animationDelay: '0.1s' }} />
          <div className="absolute left-[25%] top-[65%] h-1 w-1 rounded-full anim-dot-pop" style={{ background: 'color-mix(in srgb, var(--accent) 25%, transparent)', opacity: 0, animationDelay: '0.2s' }} />
          <div className="absolute right-[20%] top-[55%] h-2.5 w-2.5 rounded-full anim-dot-pop" style={{ background: 'color-mix(in srgb, var(--accent) 15%, transparent)', opacity: 0, animationDelay: '0.3s' }} />
          <div className="absolute left-[60%] top-[70%] h-1 w-1 rounded-full anim-dot-pop" style={{ background: 'color-mix(in srgb, var(--accent) 20%, transparent)', opacity: 0, animationDelay: '0.4s' }} />
          {/* Horizontal line */}
          <div className="absolute left-1/2 top-0 h-px -translate-x-1/2 anim-line-grow" style={{ background: 'linear-gradient(to right, transparent, color-mix(in srgb, var(--accent) 20%, transparent), transparent)', width: 0 }} />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center text-center anim-fade-up" style={{ opacity: 0 }}>
              <h2 className="text-3xl font-bold md:text-4xl" style={{ color: 'var(--fg)' }}>Ready to create?</h2>
              <p className="mt-4 max-w-md" style={{ color: 'var(--fg-muted)' }}>Start making motion graphics in seconds. No credit card required.</p>
              <button
                onClick={onGetStarted}
                className="mt-8 inline-flex h-12 items-center gap-2 rounded-md px-8 text-base font-medium text-white transition-all"
                style={{ background: 'var(--accent)' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-hover)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px var(--accent-glow)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/></svg>
                Start Creating
              </button>
              <p className="mt-4 text-sm" style={{ color: 'var(--fg-muted)' }}>Free to use · No account needed</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="anim-fade-up" style={{ borderTop: '1px solid var(--border)', opacity: 0 }}>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--fg)' }}>
                <AnimatedLogo size="h-4 w-4" color="var(--fg)" />
                Remotion <span style={{ color: 'var(--accent)' }}>AE</span>
              </span>
              <p className="mt-1 text-sm" style={{ color: 'var(--fg-muted)' }}>AI-Powered Motion Graphics</p>
            </div>
            <div className="flex items-center gap-6">
              {['Documentation', 'GitHub', 'Twitter'].map((link) => (
                <a key={link} href="#" className="text-sm transition-colors" style={{ color: 'var(--fg-muted)' }} onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--fg)'; }} onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--fg-muted)'; }}>
                  {link}
                </a>
              ))}
            </div>
          </div>
          <p className="mt-6 text-center text-xs" style={{ color: 'var(--fg-muted)' }}>© 2025 Remotion AE. All rights reserved.</p>
        </div>
      </footer>

      {/* Hero — always fixed overlay, scrolls up with content after morph */}
      <section
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '100vh',
          zIndex: morphComplete ? 1 : 10,
          pointerEvents: 'none',
          transform: `translateY(${heroScrollY}px)`,
        }}
      >
        {/* Card */}
        <div
          className="overflow-hidden mx-auto relative"
          style={{
            width: '100vw',
            height: '100vh',
            background: '#0a0a0a',
            transform: `translateX(${heroTranslateX}px) scale(${heroScale})`,
            borderRadius: `${heroRadius}px`,
            transformOrigin: 'center center',
            boxShadow: [
              `0 0 80px 20px rgba(249,115,22,0.35)`,
              `0 0 120px 40px rgba(249,115,22,0.15)`,
              heroShadow > 0 ? `0 ${heroShadow * 2}px ${heroShadow * 4}px rgba(0,0,0,0.5)` : '',
            ].filter(Boolean).join(', '),
          }}
        >
          {/* Grid overlay */}
          <div
            className="absolute inset-0"
            style={{
              opacity: 0.04 * gridOpacity,
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />

          {/* AE Text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className="font-black tracking-tighter anim-ae-reveal"
              style={{ opacity: 0, fontSize: aeTextSize, letterSpacing: '-0.05em' }}
            >
              <span className="text-white">A</span>
              <span style={{ color: 'var(--accent)' }}>E</span>
            </span>
          </div>

          {/* Line */}
          <div className="absolute left-[15%] right-[15%] top-1/2 h-[2px] -translate-y-1/2 anim-line-grow" style={{ background: 'var(--accent)', width: 0 }} />

          {/* Dot */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="h-4 w-4 rounded-full anim-dot-pop" style={{ background: 'color-mix(in srgb, var(--accent) 80%, transparent)', opacity: 0 }} />
          </div>

          {/* Corner brackets */}
          <svg className="absolute top-32 left-6 h-5 w-5 anim-fade-up-d2" style={{ opacity: 0, color: 'rgba(255,255,255,0.15)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 4v16" /><path d="M4 4h16" /></svg>
          <svg className="absolute top-32 right-6 h-5 w-5 anim-fade-up-d3" style={{ opacity: 0, color: 'rgba(255,255,255,0.15)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 4v16" /><path d="M20 4H4" /></svg>
          <svg className="absolute bottom-16 left-6 h-5 w-5 anim-fade-up-d4" style={{ opacity: 0, color: 'rgba(255,255,255,0.15)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 20V4" /><path d="M4 20h16" /></svg>
          <svg className="absolute bottom-16 right-6 h-5 w-5 anim-fade-up-d5" style={{ opacity: 0, color: 'rgba(255,255,255,0.15)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 20V4" /><path d="M20 20H4" /></svg>

          {/* Timeline bar */}
          <div className="absolute bottom-0 left-0 right-0 h-12 flex items-center px-6 gap-4 anim-fade-up-d5" style={{ opacity: 0, borderTop: '1px solid #262626' }}>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full" style={{ background: 'var(--accent)' }} />
              <span className="text-[10px] font-mono" style={{ color: 'var(--fg-faint)' }}>00:00:00</span>
            </div>
            <div className="flex-1 h-[2px] rounded-full relative" style={{ background: '#262626' }}>
              <div className="absolute left-0 top-0 h-full w-1/3 rounded-full" style={{ background: 'var(--accent)' }} />
              <div className="absolute top-1/2 left-1/3 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'var(--accent)', boxShadow: '0 0 8px var(--accent)' }} />
            </div>
            <span className="text-[10px] font-mono" style={{ color: 'var(--fg-faint)' }}>00:05:00</span>
          </div>
        </div>
      </section>
    </div>
  );
}
