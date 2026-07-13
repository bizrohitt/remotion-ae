'use client';

import { useState, useCallback } from 'react';

type IconProps = { size?: number; className?: string };

function useAnimate(delay = 500) {
  const [active, setActive] = useState(false);
  const trigger = useCallback(() => {
    setActive(true);
    setTimeout(() => setActive(false), delay);
  }, [delay]);
  return { active, trigger };
}

// --- Sidebar Nav Icons ---

export function HomeIcon({ size = 18 }: IconProps) {
  const { active, trigger } = useAnimate(400);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'scale(1.2)' : 'scale(1)', transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)' }}
      onMouseEnter={trigger}>
      <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
      <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </svg>
  );
}

export function ProjectsIcon({ size = 18 }: IconProps) {
  const { active, trigger } = useAnimate(500);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'translateY(-2px)' : 'translateY(0)', transition: 'transform 0.3s ease' }}
      onMouseEnter={trigger}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    </svg>
  );
}

export function TemplatesIcon({ size = 18 }: IconProps) {
  const { active, trigger } = useAnimate(400);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.4s ease' }}
      onMouseEnter={trigger}>
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <path d="M3 9h18" />
      <path d="M9 21V9" />
    </svg>
  );
}

export function DownloadsIcon({ size = 18 }: IconProps) {
  const { active, trigger } = useAnimate(500);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'translateY(3px)' : 'translateY(0)', transition: 'transform 0.3s ease' }}
      onMouseEnter={trigger}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}

export function SubtitlesIcon({ size = 18 }: IconProps) {
  const { active, trigger } = useAnimate(400);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'scaleX(1.15)' : 'scaleX(1)', transition: 'transform 0.3s ease' }}
      onMouseEnter={trigger}>
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <path d="M6 15h4" />
      <path d="M14 15h4" />
      <path d="M6 11h2" />
      <path d="M14 11h2" />
    </svg>
  );
}

export function CodeIcon({ size = 18 }: IconProps) {
  const { active, trigger } = useAnimate(500);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'rotate(-10deg) scale(1.1)' : 'rotate(0deg) scale(1)', transition: 'transform 0.3s ease' }}
      onMouseEnter={trigger}>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

export function RenderIcon({ size = 18 }: IconProps) {
  const { active, trigger } = useAnimate(600);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'scale(1.15)' : 'scale(1)', transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)' }}
      onMouseEnter={trigger}>
      <path d="M15 4V2" />
      <path d="M15 16v-2" />
      <path d="M8 9h2" />
      <path d="M20 9h2" />
      <path d="M17.8 11.8 19 13" />
      <path d="M15 9h0" />
      <path d="M17.8 6.2 19 5" />
      <path d="m3 21 9-9" />
      <path d="M12.2 6.2 11 5" />
    </svg>
  );
}

// --- Landing Page Feature Icons ---

export function AiGenerationIcon({ size = 20 }: IconProps) {
  const { active, trigger } = useAnimate(600);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ filter: active ? 'drop-shadow(0 0 6px var(--accent))' : 'none', transition: 'filter 0.3s ease' }}
      onMouseEnter={trigger}>
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4" />
      <path d="M22 5h-4" />
    </svg>
  );
}

export function LivePreviewIcon({ size = 20 }: IconProps) {
  const { active, trigger } = useAnimate(400);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'scale(1.2)' : 'scale(1)', transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)' }}
      onMouseEnter={trigger}>
      <polygon points="6 3 20 12 6 21 6 3" />
    </svg>
  );
}

export function TemplateLibIcon({ size = 20 }: IconProps) {
  const { active, trigger } = useAnimate(500);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'rotate(15deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }}
      onMouseEnter={trigger}>
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <path d="M3 9h18" />
      <path d="M9 21V9" />
    </svg>
  );
}

export function VideoExportIcon({ size = 20 }: IconProps) {
  const { active, trigger } = useAnimate(500);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'translateY(2px)' : 'translateY(0)', transition: 'transform 0.3s ease' }}
      onMouseEnter={trigger}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}

export function CustomStyleIcon({ size = 20 }: IconProps) {
  const { active, trigger } = useAnimate(500);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'rotate(-15deg) scale(1.1)' : 'rotate(0deg) scale(1)', transition: 'transform 0.3s ease' }}
      onMouseEnter={trigger}>
      <circle cx="13.5" cy="6.5" r="2.5" />
      <path d="M17.5 10.5 21 7" />
      <path d="m2 21 8.5-8.5" />
      <path d="M11.5 12.5 7 17" />
      <path d="m14 3 7 7" />
    </svg>
  );
}

export function BlazingFastIcon({ size = 20 }: IconProps) {
  const { active, trigger } = useAnimate(400);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'scale(1.25) rotate(-5deg)' : 'scale(1) rotate(0deg)', transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1)' }}
      onMouseEnter={trigger}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

// --- Quick Action Icons ---

export function ScratchIcon({ size = 20 }: IconProps) {
  const { active, trigger } = useAnimate(500);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'rotate(-10deg) scale(1.1)' : 'rotate(0deg) scale(1)', transition: 'transform 0.3s ease' }}
      onMouseEnter={trigger}>
      <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
    </svg>
  );
}

export function TemplateStartIcon({ size = 20 }: IconProps) {
  const { active, trigger } = useAnimate(500);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'scale(1.15)' : 'scale(1)', transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)' }}
      onMouseEnter={trigger}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M3 9h18" />
      <path d="M9 21V9" />
    </svg>
  );
}

export function ImportIcon({ size = 20 }: IconProps) {
  const { active, trigger } = useAnimate(500);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className="cursor-pointer" style={{ transform: active ? 'translateY(-2px)' : 'translateY(0)', transition: 'transform 0.3s ease' }}
      onMouseEnter={trigger}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  );
}
