'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useProjectStore } from '@/store/useProjectStore';
import { useGenerate } from '@/hooks/useGenerate';
import { TemplateGallery } from '@/components/TemplateGallery';
import { AnimatedLogo } from '@/components/AnimatedLogo';
import { useTheme } from '@/components/theme';

function AnimatedHomeIcon({ size = 14 }: { size?: number }) {
  const [bouncing, setBouncing] = useState(false);
  const trigger = useCallback(() => {
    setBouncing(true);
    setTimeout(() => setBouncing(false), 500);
  }, []);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="cursor-pointer"
      style={{
        transition: bouncing ? 'none' : 'transform 0.3s ease',
        transform: bouncing ? 'translateY(-3px) scale(1.15)' : 'translateY(0) scale(1)',
      }}
      onMouseEnter={trigger}
      onClick={trigger}
    >
      <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
      <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </svg>
  );
}

const QUICK_TEMPLATES = [
  { name: 'Kinetic Typography', desc: 'Bold text animations with word-by-word reveals an...' },
  { name: 'Cinematic Intro', desc: 'Dramatic fade-in with layered elements and...' },
  { name: 'Minimal Slide', desc: 'Clean slide-in animations perfect for presentations...' },
  { name: 'Bounce Pop', desc: 'Playful bounce animations that bring...' },
];

const LEFT_MIN = 220;
const LEFT_MAX = 500;
const RIGHT_MIN = 200;
const RIGHT_MAX = 450;

export function TimelineEditor({ onBack }: { onBack: () => void }) {
  const [leftTab, setLeftTab] = useState<'generate' | 'templates'>('generate');
  const [rightTab, setRightTab] = useState<'scene' | 'settings'>('scene');
  const [mobilePanel, setMobilePanel] = useState<'left' | 'center' | 'right'>('center');
  const [prompt, setPrompt] = useState('');
  const [leftWidth, setLeftWidth] = useState(300);
  const [rightWidth, setRightWidth] = useState(280);
  const dragging = useRef<'left' | 'right' | null>(null);
  const startX = useRef(0);
  const startWidth = useRef(0);
  const project = useProjectStore();
  const { generate, isLoading } = useGenerate();
  const { theme, toggle } = useTheme();
  const scene = project.scene;

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;
    try { await generate(prompt, { autoSave: true }); } catch (err) { console.error(err); }
  };

  const onPointerDown = useCallback((side: 'left' | 'right', e: React.PointerEvent) => {
    e.preventDefault();
    dragging.current = side;
    startX.current = e.clientX;
    startWidth.current = side === 'left' ? leftWidth : rightWidth;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, [leftWidth, rightWidth]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - startX.current;
    if (dragging.current === 'left') {
      setLeftWidth(Math.min(LEFT_MAX, Math.max(LEFT_MIN, startWidth.current + dx)));
    } else {
      setRightWidth(Math.min(RIGHT_MAX, Math.max(RIGHT_MIN, startWidth.current - dx)));
    }
  }, []);

  const onPointerUp = useCallback(() => {
    dragging.current = null;
  }, []);

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header className="flex items-center justify-between h-14 px-4 sm:px-6 flex-shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
        <a href="/" className="flex items-center gap-1.5">
          <AnimatedLogo size="h-6 w-6" />
          <span className="text-lg font-bold" style={{ color: 'var(--fg)' }}>Remotion </span>
          <span className="text-lg font-bold" style={{ color: 'var(--accent)' }}>AE</span>
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          <a href="#features" className="text-sm transition-colors" style={{ color: 'var(--fg-muted)' }} onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--fg)'; }} onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--fg-muted)'; }}>Features</a>
          <a href="#templates" className="text-sm transition-colors" style={{ color: 'var(--fg-muted)' }} onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--fg)'; }} onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--fg-muted)'; }}>Templates</a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-sm transition-all"
            style={{ color: 'var(--fg-muted)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--fg)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--fg-muted)'; }}
          >
            {theme === 'dark' ? '☀' : '☽'}
          </button>
          <button
            onClick={onBack}
            className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-all"
            style={{ color: 'var(--fg-muted)', border: '1px solid var(--border)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--fg)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--fg-muted)'; }}
          >
            <AnimatedHomeIcon />
            Home
          </button>
        </div>
      </header>

      {/* Mobile Panel Tabs */}
      <div className="flex md:hidden border-b" style={{ borderColor: 'var(--border)' }}>
        {(['left', 'center', 'right'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setMobilePanel(p)}
            className="flex-1 px-4 py-2.5 text-xs font-medium capitalize transition-colors"
            style={{
              color: mobilePanel === p ? 'var(--accent)' : 'var(--fg-muted)',
              borderBottom: `2px solid ${mobilePanel === p ? 'var(--accent)' : 'transparent'}`,
            }}
          >
            {p === 'left' ? 'Generate' : p === 'center' ? 'Canvas' : 'Properties'}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div
        className="flex flex-1 min-h-0 overflow-hidden"
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{ cursor: dragging.current ? (dragging.current === 'left' ? 'col-resize' : 'col-resize') : undefined }}
      >
        {/* Left Panel */}
        <aside
          className={`
            flex flex-col flex-shrink-0 overflow-hidden
            ${mobilePanel !== 'left' ? 'hidden md:flex' : 'flex'}
          `}
          style={{ width: leftWidth, borderRight: '1px solid var(--border)', background: 'var(--bg-alt)' }}
        >
          {/* Tabs */}
          <div className="flex gap-2 p-3">
            {(['generate', 'templates'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setLeftTab(tab)}
                className="flex-1 px-4 py-2 text-sm font-medium capitalize rounded-lg transition-all"
                style={{
                  background: leftTab === tab ? 'var(--bg)' : 'transparent',
                  color: leftTab === tab ? 'var(--fg)' : 'var(--fg-muted)',
                  border: `1px solid ${leftTab === tab ? 'var(--border)' : 'transparent'}`,
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {leftTab === 'generate' ? (
              <div className="flex flex-col gap-5">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold mb-3" style={{ color: 'var(--fg)' }}>
                    <span style={{ color: 'var(--accent)' }}>✦</span> Generate
                  </h3>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value.slice(0, 500))}
                    placeholder="Describe your animation... (e.g. 'A cinematic logo reveal with golden particles')"
                    rows={4}
                    className="w-full px-3 py-2.5 rounded-xl text-sm resize-none transition-all"
                    style={{ background: 'var(--bg)', color: 'var(--fg)', border: '1px solid var(--border)' }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--border-focus)'; e.currentTarget.style.boxShadow = '0 0 0 3px var(--accent-glow)'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs" style={{ color: 'var(--fg-faint)' }}>{prompt.length}</span>
                    <button
                      onClick={handleGenerate}
                      disabled={!prompt.trim() || isLoading}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-white transition-all"
                      style={{ background: !prompt.trim() || isLoading ? 'var(--fg-muted)' : 'var(--accent)' }}
                    >
                      {isLoading ? (
                        <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin-slow" />
                      ) : (
                        <span>✦</span>
                      )}
                      Generate
                    </button>
                  </div>
                </div>

                <div className="h-px" style={{ background: 'var(--border)' }} />

                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold mb-3" style={{ color: 'var(--fg)' }}>
                    <span style={{ color: 'var(--fg-muted)' }}>⊞</span> Quick Templates
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {QUICK_TEMPLATES.map((t) => (
                      <button
                        key={t.name}
                        onClick={() => setPrompt(`Create a ${t.name.toLowerCase()} animation`)}
                        className="p-3 rounded-xl text-left transition-all"
                        style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}
                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
                      >
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--fg)' }}>{t.name}</p>
                        <p className="text-[11px] leading-tight" style={{ color: 'var(--fg-faint)' }}>{t.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <TemplateGallery />
            )}
          </div>
        </aside>

        {/* Left Resize Handle */}
        <div
          className="hidden md:flex resize-handle w-1.5 flex-shrink-0 items-center justify-center cursor-col-resize group"
          onPointerDown={(e) => onPointerDown('left', e)}
          style={{ background: 'var(--bg)' }}
        >
          <div className="w-0.5 h-8 rounded-full transition-all" style={{ background: dragging.current === 'left' ? 'var(--accent)' : 'var(--border-strong)' }} />
        </div>

        {/* Center - Canvas */}
        <div className={`flex-1 flex flex-col min-w-0 ${mobilePanel !== 'center' ? 'hidden md:flex' : 'flex'}`}>
          {/* Top bar */}
          <header className="flex items-center justify-between h-12 px-4" style={{ borderBottom: '1px solid var(--border)' }}>
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={onBack}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-sm transition-colors flex-shrink-0"
                style={{ color: 'var(--fg-muted)' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                ←
              </button>
              <input
                type="text"
                value={scene?.meta.title || 'Untitled Project'}
                onChange={(e) => project.updateSceneMetadata({ title: e.target.value })}
                className="text-sm font-semibold bg-transparent border-none outline-none truncate min-w-0"
                style={{ color: 'var(--fg)' }}
              />
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button className="h-7 w-7 flex items-center justify-center rounded-lg text-sm" style={{ color: 'var(--fg-faint)' }}>↩</button>
              <button className="h-7 w-7 flex items-center justify-center rounded-lg text-sm" style={{ color: 'var(--fg-faint)' }}>↪</button>
            </div>
          </header>

          {/* Canvas */}
          <div className="flex-1 flex items-center justify-center p-4 sm:p-6" style={{ background: 'var(--bg)' }}>
            <div
              className="relative w-full aspect-video rounded-xl overflow-hidden flex items-center justify-center"
              style={{ background: scene?.meta.background || '#000', border: '1px solid var(--border)' }}
            >
              {scene?.scenes[0]?.elements?.length ? (
                <p className="text-sm" style={{ color: 'var(--fg-faint)' }}>Scene elements will render here</p>
              ) : (
                <div className="text-center">
                  <p className="text-sm mb-1" style={{ color: 'var(--fg-faint)' }}>Empty canvas</p>
                  <p className="text-xs" style={{ color: 'var(--fg-faint)' }}>Generate or add elements to start</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Resize Handle */}
        <div
          className="hidden md:flex resize-handle w-1.5 flex-shrink-0 items-center justify-center cursor-col-resize group"
          onPointerDown={(e) => onPointerDown('right', e)}
          style={{ background: 'var(--bg)' }}
        >
          <div className="w-0.5 h-8 rounded-full transition-all" style={{ background: dragging.current === 'right' ? 'var(--accent)' : 'var(--border-strong)' }} />
        </div>

        {/* Right Panel - Properties */}
        <aside
          className={`
            flex flex-col flex-shrink-0 overflow-hidden
            ${mobilePanel !== 'right' ? 'hidden md:flex' : 'flex'}
          `}
          style={{ width: rightWidth, borderLeft: '1px solid var(--border)', background: 'var(--bg-alt)' }}
        >
          {/* Header */}
          <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--accent)' }}>✦</span>
            <span className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>Properties</span>
          </div>
          {/* Tabs */}
          <div className="flex gap-1 p-2" style={{ borderBottom: '1px solid var(--border)' }}>
            {(['scene', 'settings'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setRightTab(tab)}
                className="flex-1 px-4 py-2 text-sm font-medium capitalize rounded-lg transition-all"
                style={{
                  background: rightTab === tab ? 'var(--bg)' : 'transparent',
                  color: rightTab === tab ? 'var(--fg)' : 'var(--fg-muted)',
                  border: `1px solid ${rightTab === tab ? 'var(--border)' : 'transparent'}`,
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {rightTab === 'scene' ? (
              <div className="flex flex-col gap-4">
                <PropertyField label="Title">
                  <input
                    type="text"
                    value={scene?.meta.title || ''}
                    onChange={(e) => project.updateSceneMetadata({ title: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-transparent outline-none"
                    style={{ border: '1px solid var(--border)', color: 'var(--fg)' }}
                  />
                </PropertyField>

                <PropertyField label="Resolution">
                  <input
                    type="text"
                    value={`${scene?.meta.width || 1920} × ${scene?.meta.height || 1080}`}
                    readOnly
                    className="w-full px-3 py-2 rounded-lg text-sm bg-transparent outline-none"
                    style={{ border: '1px solid var(--border)', color: 'var(--fg)' }}
                  />
                </PropertyField>

                <PropertyField label="FPS">
                  <input
                    type="number"
                    value={scene?.meta.fps || 30}
                    onChange={(e) => project.updateSceneMetadata({ fps: Number(e.target.value) as 24 | 25 | 30 | 60 })}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-transparent outline-none"
                    style={{ border: '1px solid var(--border)', color: 'var(--fg)' }}
                  />
                </PropertyField>

                <PropertyField label="Duration">
                  <input
                    type="text"
                    value={`${((scene?.scenes.reduce((s, c) => s + c.durationFrames, 0) || 0) / (scene?.meta.fps || 30)).toFixed(1)}s (${scene?.scenes.reduce((s, c) => s + c.durationFrames, 0) || 0} frames)`}
                    readOnly
                    className="w-full px-3 py-2 rounded-lg text-sm bg-transparent outline-none"
                    style={{ border: '1px solid var(--border)', color: 'var(--fg)' }}
                  />
                </PropertyField>

                <PropertyField label="Background">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={scene?.meta.background || '#000000'}
                      onChange={(e) => project.updateSceneMetadata({ background: e.target.value })}
                      className="h-8 w-8 rounded cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={scene?.meta.background || '#000000'}
                      onChange={(e) => project.updateSceneMetadata({ background: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-lg text-sm bg-transparent outline-none font-mono"
                      style={{ border: '1px solid var(--border)', color: 'var(--fg)' }}
                    />
                  </div>
                </PropertyField>

                <PropertyField label="Scenes">
                  <div className="px-3 py-2 rounded-lg text-sm" style={{ border: '1px solid var(--border)', color: 'var(--fg)' }}>
                    {scene?.scenes.length || 0} scene{(scene?.scenes.length || 0) !== 1 ? 's' : ''}
                  </div>
                </PropertyField>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <PropertyField label="Resolution">
                  <select
                    value={`${scene?.meta.width}x${scene?.meta.height}`}
                    onChange={(e) => {
                      const [w, h] = e.target.value.split('x').map(Number);
                      project.updateSceneMetadata({ width: w, height: h });
                    }}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-transparent outline-none cursor-pointer"
                    style={{ border: '1px solid var(--border)', color: 'var(--fg)' }}
                  >
                    <option value="1920x1080">1920 × 1080 (16:9)</option>
                    <option value="1080x1920">1080 × 1920 (9:16)</option>
                    <option value="1080x1080">1080 × 1080 (1:1)</option>
                    <option value="3840x2160">3840 × 2160 (4K)</option>
                  </select>
                </PropertyField>

                <PropertyField label="FPS">
                  <select
                    value={scene?.meta.fps || 30}
                    onChange={(e) => project.updateSceneMetadata({ fps: Number(e.target.value) as 24 | 25 | 30 | 60 })}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-transparent outline-none cursor-pointer"
                    style={{ border: '1px solid var(--border)', color: 'var(--fg)' }}
                  >
                    <option value={24}>24 fps</option>
                    <option value={30}>30 fps</option>
                    <option value={60}>60 fps</option>
                  </select>
                </PropertyField>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function PropertyField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--fg-muted)' }}>{label}</label>
      {children}
    </div>
  );
}
