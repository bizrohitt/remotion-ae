'use client';

import { useState, useCallback, type ReactNode } from 'react';
import { useProjectStore } from '@/store/useProjectStore';
import { ThemeToggle } from '@/components/ThemeToggle';
import { AnimatedLogo } from '@/components/AnimatedLogo';
import { HomeIcon, ProjectsIcon, TemplatesIcon, DownloadsIcon, SubtitlesIcon, CodeIcon, RenderIcon } from '@/components/AnimatedIcons';

type Page = 'home' | 'projects' | 'templates' | 'downloads' | 'settings' | 'subtitles' | 'code' | 'render' | 'editor';

const NAV_TOP: { id: Page; icon: ReactNode; label: string }[] = [
  { id: 'home', icon: <HomeIcon />, label: 'Home' },
  { id: 'projects', icon: <ProjectsIcon />, label: 'Projects' },
  { id: 'templates', icon: <TemplatesIcon />, label: 'Templates' },
  { id: 'downloads', icon: <DownloadsIcon />, label: 'Downloads' },
];

const NAV_MID: { id: Page; icon: ReactNode; label: string }[] = [
  { id: 'subtitles', icon: <SubtitlesIcon />, label: 'Subtitles' },
  { id: 'code', icon: <CodeIcon />, label: 'JSON' },
  { id: 'render', icon: <RenderIcon />, label: 'Render' },
];

export function Sidebar({ active, onNavigate }: { active: Page; onNavigate: (p: Page) => void }) {
  const [collapsed, setCollapsed] = useState(false);
  const [hoverExpand, setHoverExpand] = useState(false);
  const project = useProjectStore();

  const isExpanded = !collapsed || hoverExpand;
  const width = isExpanded ? 180 : 60;

  const handleNav = useCallback((id: Page) => {
    onNavigate(id);
    setCollapsed(true);
  }, [onNavigate]);

  return (
    <aside
      className="flex flex-col h-screen flex-shrink-0 py-3 transition-all duration-200 ease-out overflow-hidden"
      style={{ width, background: 'var(--bg-alt)', borderRight: '1px solid var(--border)' }}
      onMouseEnter={() => setHoverExpand(true)}
      onMouseLeave={() => setHoverExpand(false)}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-3 mb-4">
        <button
          onClick={() => handleNav('home')}
          className="flex h-9 w-9 items-center justify-center flex-shrink-0"
          title="Remotion AE"
          style={{ cursor: 'pointer' }}
        >
          <AnimatedLogo size="h-7 w-7" className="sidebar-logo" />
        </button>
        {isExpanded && (
          <span className="text-sm font-semibold whitespace-nowrap" style={{ color: 'var(--fg)' }}>
            Remotion AE
          </span>
        )}
      </div>

      {/* Avatar */}
      <div className="flex items-center gap-3 px-3 mb-4">
        <div
          className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
          style={{ background: 'var(--bg-muted)', color: 'var(--fg-muted)', border: '1px solid var(--border)' }}
        >
          Y
        </div>
        {isExpanded && (
          <span className="text-xs whitespace-nowrap" style={{ color: 'var(--fg-muted)' }}>
            {project.title || 'Untitled'}
          </span>
        )}
      </div>

      {/* Top nav */}
      <nav className="flex flex-col gap-0.5 flex-1 px-2">
        {NAV_TOP.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              title={item.label}
              className="flex items-center gap-3 h-9 rounded-xl text-sm transition-all"
              style={{
                background: isActive ? 'var(--accent-soft)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--fg-muted)',
                padding: isExpanded ? '0 12px' : '0',
                justifyContent: isExpanded ? 'flex-start' : 'center',
              }}
              onMouseEnter={(e) => { if (!isActive) { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--fg)'; }}}
              onMouseLeave={(e) => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--fg-muted)'; }}}
            >
              <span className="flex-shrink-0 w-5 text-center">{item.icon}</span>
              {isExpanded && <span className="whitespace-nowrap">{item.label}</span>}
            </button>
          );
        })}

        <div className="h-px my-2 mx-2" style={{ background: 'var(--border)' }} />

        {NAV_MID.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              title={item.label}
              className="flex items-center gap-3 h-9 rounded-xl text-sm transition-all"
              style={{
                background: isActive ? 'var(--accent-soft)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--fg-muted)',
                padding: isExpanded ? '0 12px' : '0',
                justifyContent: isExpanded ? 'flex-start' : 'center',
              }}
              onMouseEnter={(e) => { if (!isActive) { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--fg)'; }}}
              onMouseLeave={(e) => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--fg-muted)'; }}}
            >
              <span className="flex-shrink-0 w-5 text-center">{item.icon}</span>
              {isExpanded && <span className="whitespace-nowrap">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="flex flex-col gap-1 px-2 mt-auto">
        <div className="h-px mb-1 mx-2" style={{ background: 'var(--border)' }} />

        {/* Collapse toggle */}
        <button
          onClick={() => { setCollapsed(!collapsed); setHoverExpand(false); }}
          title={collapsed ? 'Expand' : 'Collapse'}
          className="flex items-center gap-3 h-9 rounded-xl text-sm transition-all"
          style={{
            color: 'var(--fg-muted)',
            padding: isExpanded ? '0 12px' : '0',
            justifyContent: isExpanded ? 'flex-start' : 'center',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--fg)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--fg-muted)'; }}
        >
          <svg
            className="flex-shrink-0 w-5 h-5 transition-transform duration-200"
            style={{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)' }}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 17l-5-5 5-5" />
            <path d="M18 17l-5-5 5-5" />
          </svg>
          {isExpanded && <span className="whitespace-nowrap">{collapsed ? 'Expand' : 'Collapse'}</span>}
        </button>

        <ThemeToggle compact={!isExpanded} />
      </div>
    </aside>
  );
}

export type { Page };
