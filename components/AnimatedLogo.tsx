'use client';

import { useRef, useEffect } from 'react';

export function AnimatedLogo({ size = 'h-5 w-5', className = '', color = '#61dafb' }: { size?: string; className?: string; color?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.animation = 'spin 0.6s ease-in-out';
    const t = setTimeout(() => { if (ref.current) ref.current.style.animation = 'none'; }, 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <svg
      ref={ref}
      viewBox="-11.5 -10.23174 23 20.46348"
      className={`${size} ${className}`}
      style={{ cursor: 'pointer' }}
      onMouseEnter={(e) => { e.currentTarget.style.animation = 'spin 0.6s ease-in-out'; }}
      onMouseLeave={(e) => { e.currentTarget.style.animation = 'none'; }}
    >
      <circle cx="0" cy="0" r="2.05" fill={color} />
      <g stroke={color} strokeWidth="1" fill="none">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  );
}
