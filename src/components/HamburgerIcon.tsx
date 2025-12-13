'use client';

import React from 'react';

interface HamburgerIconProps {
  open?: boolean;
  size?: number;     // total icon width
  color?: string;
}

export default function HamburgerIcon({
  open = false,
  size = 28,
  color = '#000',
}: HamburgerIconProps) {
  const barHeight = Math.max(4, Math.round(size * 0.18)); // responsive thickness
  const gap = Math.round(size * 0.2);

  return (
    <div
      role="img"
      aria-label="Menu"
      aria-hidden
      style={{
        width: size,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap,
        cursor: 'pointer',
      }}
    >
      {/* TOP BAR */}
      <span
        style={{
          height: barHeight,
          width: '100%',
          backgroundColor: color,
          borderRadius: barHeight,
          transition: 'transform 0.3s ease, opacity 0.3s ease',
          transform: open
            ? `rotate(45deg) translateY(${gap}px)`
            : 'none',
          transformOrigin: 'center',
        }}
      />

      {/* MIDDLE BAR */}
      <span
        style={{
          height: barHeight,
          width: '70%',
          backgroundColor: color,
          borderRadius: barHeight,
          transition: 'opacity 0.25s ease',
          opacity: open ? 0 : 1,
        }}
      />

      {/* BOTTOM BAR */}
      <span
        style={{
          height: barHeight,
          width: '40%',
          backgroundColor: color,
          borderRadius: barHeight,
          transition: 'transform 0.3s ease, opacity 0.3s ease',
          transform: open
            ? `rotate(-45deg) translateY(-${gap}px)`
            : 'none',
          transformOrigin: 'center',
        }}
      />
    </div>
  );
}
