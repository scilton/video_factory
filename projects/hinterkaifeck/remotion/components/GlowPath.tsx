import React from 'react';

/**
 * Glowing line-art primitive for the Room 313 nocturnal Glow Sketch style:
 * one path drawn twice — a wide soft underlay and a sharp core line.
 * dashProgress (0..1) animates the line drawing itself on, using the
 * normalized pathLength trick.
 */
export const GlowPath: React.FC<{
  d: string;
  color: string;
  w?: number;
  glowOpacity?: number;
  opacity?: number;
  dashProgress?: number;
  fill?: string;
}> = ({d, color, w = 3, glowOpacity = 0.28, opacity = 1, dashProgress = 1, fill = 'none'}) => (
  <>
    <path
      d={d}
      fill={fill}
      stroke={color}
      strokeWidth={w * 3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity * glowOpacity}
      pathLength={1}
      strokeDasharray="1"
      strokeDashoffset={1 - dashProgress}
    />
    <path
      d={d}
      fill={fill}
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      pathLength={1}
      strokeDasharray="1"
      strokeDashoffset={1 - dashProgress}
    />
  </>
);

export const GlowCircle: React.FC<{
  cx: number;
  cy: number;
  r: number;
  color: string;
  w?: number;
  glowOpacity?: number;
  opacity?: number;
  dashProgress?: number;
  fill?: string;
}> = ({cx, cy, r, color, w = 3, glowOpacity = 0.28, opacity = 1, dashProgress = 1, fill = 'none'}) => (
  <>
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill={fill}
      stroke={color}
      strokeWidth={w * 3.2}
      opacity={opacity * glowOpacity}
      pathLength={1}
      strokeDasharray="1"
      strokeDashoffset={1 - dashProgress}
    />
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill={fill}
      stroke={color}
      strokeWidth={w}
      opacity={opacity}
      pathLength={1}
      strokeDasharray="1"
      strokeDashoffset={1 - dashProgress}
    />
  </>
);

/** Deterministic pseudo-random from an index, for particles and flicker. */
export const prand = (i: number, salt = 0): number => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
