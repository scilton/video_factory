import React from 'react';
import {interpolate} from 'remotion';
import {theme} from '../../theme';
import {GlowPath, GlowCircle, clamp01} from './GlowPath';

/**
 * Room 313 channel logo — option B, the single-line door.
 * Draws itself on over ~2.4s of its local time `t` (seconds), then holds.
 * viewBox 0 0 220 460: door at top, wordmark below.
 */
export const Logo313: React.FC<{
  t: number;
  width?: number;
  withWordmark?: boolean;
  opacity?: number;
}> = ({t, width = 260, withWordmark = true, opacity = 1}) => {
  const C = theme.colors;
  const frame1 = clamp01(t / 1.0); // outer frame draws
  const frame2 = clamp01((t - 0.55) / 0.85); // inner door line
  const details = clamp01((t - 1.35) / 0.5); // plate + knob
  const wordmark = clamp01((t - 1.7) / 0.6);

  const h = (width * 460) / 220;

  return (
    <svg
      width={width}
      height={withWordmark ? h : (width * 340) / 220}
      viewBox={withWordmark ? '0 0 220 460' : '0 0 220 340'}
      style={{opacity, overflow: 'visible'}}
    >
      {/* single-line door, one continuous stroke */}
      <GlowPath
        d="M30 315 L30 30 L190 30 L190 315"
        color={C.ember}
        w={4}
        dashProgress={frame1}
      />
      <GlowPath
        d="M63 315 L63 80 L157 80 L157 315"
        color={C.ember}
        w={3}
        dashProgress={frame2}
      />
      {/* number plate + knob */}
      <g opacity={details}>
        <rect
          x={88}
          y={112}
          width={44}
          height={32}
          rx={6}
          fill="none"
          stroke={C.ember}
          strokeWidth={3}
        />
        <text
          x={110}
          y={135}
          textAnchor="middle"
          fontFamily="DejaVu Sans, sans-serif"
          fontWeight="bold"
          fontSize={19}
          fill={C.ember}
        >
          313
        </text>
        <GlowCircle cx={145} cy={200} r={5} color={C.ember} w={2.5} />
      </g>
      {withWordmark ? (
        <g opacity={wordmark}>
          <text
            x={110}
            y={395}
            textAnchor="middle"
            direction="rtl"
            fontFamily="Cairo, sans-serif"
            fontWeight={900}
            fontSize={44}
            fill={C.bone}
          >
            {theme.channelName}
          </text>
          <text
            x={110}
            y={432}
            textAnchor="middle"
            fontFamily="DejaVu Sans, sans-serif"
            fontSize={15}
            letterSpacing={6}
            fill={C.fog}
          >
            {theme.channelNameLatin}
          </text>
        </g>
      ) : null}
    </svg>
  );
};

/** Cold-open: logo draws on black, episode title under it, then fades out. */
export const ColdOpen: React.FC<{
  t: number; // video time in seconds
  duration: number; // intro length
  episodeTitle: string;
}> = ({t, duration, episodeTitle}) => {
  const C = theme.colors;
  const fade = interpolate(t, [duration - 0.6, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const titleOp = clamp01((t - 2.2) / 0.5) * fade;
  const breathe = 1 + 0.008 * Math.sin(t * 2.2);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: C.abyss,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: fade,
      }}
    >
      <div style={{transform: `scale(${breathe})`}}>
        <Logo313 t={t} width={230} />
      </div>
      <div
        style={{
          marginTop: 26,
          opacity: titleOp,
          fontFamily: 'Cairo, sans-serif',
          fontWeight: 700,
          fontSize: 30,
          color: C.fog,
          direction: 'rtl',
        }}
      >
        {episodeTitle}
      </div>
    </div>
  );
};
