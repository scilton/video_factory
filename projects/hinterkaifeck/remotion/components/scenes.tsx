import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../../theme';
import {GlowPath, GlowCircle, prand, clamp01} from './GlowPath';
import {Logo313} from './Logo313';

const C = theme.colors;
const W = 1280;
const H = 720;

const useT = (): number => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps;
};

/** Windowed scene wrapper: crossfade in/out + slow camera push. */
const Shell: React.FC<{
  from: number;
  to: number;
  fade?: number;
  camFrom?: number;
  camTo?: number;
  bg?: string;
  children: React.ReactNode;
}> = ({from, to, fade = 0.6, camFrom = 1, camTo = 1.06, bg = C.abyss, children}) => {
  const t = useT();
  if (t < from - fade || t > to + fade) return null;
  const opacity = interpolate(t, [from - fade, from, to, to + fade], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(t, [Math.max(0, from - fade), to + fade], [camFrom, camTo], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{opacity, backgroundColor: bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: '50% 62%'}}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

/* ------------------------------------------------------------------ */
/* Scene 1 — the farm at night.                                        */
/* ------------------------------------------------------------------ */
export const FarmScene: React.FC<{
  from: number;
  to: number;
  dangerFrom: number; // "ولقوا الستة مقتولين" begins (video time)
  dangerTo: number;
}> = ({from, to, dangerFrom, dangerTo}) => {
  const t = useT();

  // window light: nervous flicker; turns blood red during the danger beat
  const flick = 0.45 + 0.22 * Math.sin(t * 7.3) + 0.12 * Math.sin(t * 23.7);
  const danger = clamp01((t - dangerFrom) / 0.5) * clamp01((dangerTo - t) / 0.6);
  const pulse = 0.5 + 0.5 * Math.sin((t - dangerFrom) * 9);
  const winOp = flick * (1 - danger) + (0.35 + 0.65 * pulse) * danger;
  const winColor = danger > 0.35 ? C.danger : C.ember;

  const fogX1 = 90 * Math.sin(t * 0.21);
  const fogX2 = -110 * Math.sin(t * 0.16 + 2);

  return (
    <Shell from={from} to={to} camFrom={1.0} camTo={1.08}>
      <Svg>
        {/* stars */}
        {Array.from({length: 34}).map((_, i) => (
          <circle
            key={i}
            cx={prand(i, 1) * W}
            cy={prand(i, 2) * 320}
            r={prand(i, 3) > 0.8 ? 2 : 1.2}
            fill={C.bone}
            opacity={0.14 + prand(i, 4) * 0.3 * (0.6 + 0.4 * Math.sin(t * 1.7 + i))}
          />
        ))}
        {/* moon */}
        <circle cx={1035} cy={128} r={86} fill={C.bone} opacity={0.07} />
        <circle cx={1035} cy={128} r={54} fill={C.bone} opacity={0.5} />
        <circle cx={1018} cy={116} r={10} fill={C.abyss} opacity={0.25} />
        <circle cx={1052} cy={142} r={7} fill={C.abyss} opacity={0.2} />

        {/* ground line */}
        <GlowPath d={`M0 566 L${W} 566`} color={C.fog} w={2.5} opacity={0.7} />

        {/* farm house */}
        <GlowPath d="M420 566 L420 430 L610 430 L610 566" color={C.ember} w={3.5} />
        <GlowPath d="M398 432 L515 336 L632 432" color={C.ember} w={3.5} />
        <GlowPath d="M495 566 L495 486 L540 486 L540 566" color={C.ember} w={2.5} opacity={0.85} />
        {/* lit windows */}
        <rect x={556} y={456} width={30} height={26} fill={winColor} opacity={winOp} />
        <GlowPath d="M556 456 L586 456 L586 482 L556 482 Z" color={winColor} w={2} opacity={0.9} />
        <rect x={442} y={456} width={30} height={26} fill={winColor} opacity={winOp * 0.55} />
        <GlowPath d="M442 456 L472 456 L472 482 L442 482 Z" color={winColor} w={2} opacity={0.7} />
        {/* barn, dim */}
        <GlowPath d="M690 566 L690 480 L790 480 L790 566 M676 482 L740 430 L804 482" color={C.fog} w={2.5} opacity={0.55} />

        {/* pines */}
        {[
          {x: 880, s: 1.0},
          {x: 962, s: 0.78},
          {x: 1042, s: 1.18},
          {x: 1130, s: 0.9},
        ].map(({x, s}, i) => (
          <g key={i} opacity={0.8}>
            <GlowPath d={`M${x} 566 L${x} ${566 - 118 * s}`} color={C.spectral} w={2.5} />
            {[0, 1, 2].map((k) => {
              const wdt = (44 - k * 12) * s;
              const y = 566 - 44 * s - k * 34 * s;
              return (
                <GlowPath
                  key={k}
                  d={`M${x - wdt} ${y + 26 * s} L${x} ${y} L${x + wdt} ${y + 26 * s}`}
                  color={C.spectral}
                  w={2.5}
                />
              );
            })}
          </g>
        ))}
      </Svg>

      {/* drifting ground fog */}
      <div
        style={{
          position: 'absolute',
          left: -200 + fogX1,
          top: 500,
          width: 1000,
          height: 130,
          background: 'rgba(216,210,196,0.05)',
          filter: 'blur(26px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -260 + fogX2,
          top: 560,
          width: 1100,
          height: 120,
          background: 'rgba(216,210,196,0.04)',
          filter: 'blur(30px)',
        }}
      />
      {/* red wash on the danger beat */}
      <AbsoluteFill style={{backgroundColor: C.blood, opacity: 0.10 * danger * pulse}} />
    </Shell>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 2 — interrogation: a swinging lamp over a case file.          */
/* ------------------------------------------------------------------ */
export const InterrogationScene: React.FC<{
  from: number;
  to: number;
  hundredFrom: number; // "أكتر من 100 شخص" (video time)
  hundredTo: number;
}> = ({from, to, hundredFrom, hundredTo}) => {
  const t = useT();
  const local = t - from;
  const swing = 6.5 * Math.sin(local * 1.05) * Math.exp(-local * 0.12);
  const rad = (swing * Math.PI) / 180;
  const bulbX = 640 + 210 * Math.sin(rad);
  const bulbY = 168 - 40 * (1 - Math.cos(rad));
  const coneOp = 0.055 + 0.02 * Math.sin(t * 3.1);

  const hundOp =
    clamp01((t - hundredFrom) / 0.4) * clamp01((hundredTo - t) / 0.5);

  return (
    <Shell from={from} to={to} camFrom={1.04} camTo={1.0} bg={C.charcoal}>
      <Svg>
        {/* wall */}
        <rect x={0} y={0} width={W} height={H} fill={C.charcoal} />
        {/* swinging lamp */}
        <line x1={640} y1={-10} x2={bulbX} y2={bulbY - 26} stroke={C.fog} strokeWidth={3} opacity={0.8} />
        <GlowPath
          d={`M${bulbX - 34} ${bulbY - 24} L${bulbX + 34} ${bulbY - 24} L${bulbX + 20} ${bulbY + 4} L${bulbX - 20} ${bulbY + 4} Z`}
          color={C.ember}
          w={3}
        />
        <circle cx={bulbX} cy={bulbY + 16} r={10} fill={C.ember} opacity={0.9} />
        <circle cx={bulbX} cy={bulbY + 16} r={26} fill={C.ember} opacity={0.22} />
        {/* light cone follows the lamp */}
        <polygon
          points={`${bulbX - 8},${bulbY + 22} ${bulbX + 8},${bulbY + 22} ${bulbX + 210},560 ${bulbX - 210},560`}
          fill={C.ember}
          opacity={coneOp}
        />

        {/* table + case file */}
        <GlowPath d="M330 566 L950 566" color={C.bone} w={3} opacity={0.85} />
        <GlowPath d="M400 566 L392 640 M880 566 L888 640" color={C.bone} w={3} opacity={0.5} />
        {/* paper stack */}
        <g transform="rotate(-4 560 540)">
          <GlowPath d="M500 512 L626 512 L626 560 L500 560 Z" color={C.bone} w={2.5} opacity={0.8} />
          <GlowPath d="M514 528 L610 528 M514 540 L610 540 M514 552 L588 552" color={C.fog} w={1.6} opacity={0.7} />
        </g>
        <g transform="rotate(6 760 540)">
          <GlowPath d="M712 520 L812 520 L812 560 L712 560 Z" color={C.bone} w={2.5} opacity={0.6} />
        </g>
        {/* coffee cup, long night */}
        <GlowPath d="M860 528 L892 528 L888 560 L864 560 Z" color={C.fog} w={2.5} opacity={0.7} />
        <path d="M892 532 q16 4 0 16" fill="none" stroke={C.fog} strokeWidth={2.5} opacity={0.7} />

        {/* "100+" looms behind when spoken */}
        <text
          x={640}
          y={400}
          textAnchor="middle"
          fontFamily="Cairo, sans-serif"
          fontWeight={900}
          fontSize={190}
          fill="none"
          stroke={C.ember}
          strokeWidth={2}
          opacity={0.16 * hundOp}
        >
          +100
        </text>
      </Svg>
    </Shell>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 3 — the séance room. Teal = supernatural.                     */
/* ------------------------------------------------------------------ */
export const SeanceScene: React.FC<{
  from: number;
  to: number;
  flareFrom: number; // "يسألوهم مين القاتل" (video time)
  flareTo: number;
}> = ({from, to, flareFrom, flareTo}) => {
  const t = useT();
  const local = t - from;

  const flameSY = 1 + 0.16 * Math.sin(t * 13) + 0.07 * Math.sin(t * 29);
  const flameSkew = 3.2 * Math.sin(t * 9.1);
  const flare = clamp01((t - flareFrom) / 0.6) * clamp01((flareTo - t) / 0.8);
  const orbOp = 0.22 + 0.1 * Math.sin(t * 1.7) + 0.35 * flare;
  const orbR = 42 + 6 * Math.sin(t * 1.3) + 26 * flare;
  const wisp = (ph: number): number => clamp01(((local * 0.35 + ph) % 1.6) / 1.6);

  return (
    <Shell from={from} to={to} camFrom={1.0} camTo={1.05} bg={'#070B10'}>
      <Svg>
        {/* round table */}
        <ellipse cx={640} cy={540} rx={285} ry={64} fill="none" stroke={C.ember} strokeWidth={3} opacity={0.85} />
        <ellipse cx={640} cy={540} rx={285} ry={64} fill={C.ember} opacity={0.045} />
        <GlowPath d="M560 596 L548 672 M720 596 L732 672" color={C.ember} w={3} opacity={0.5} />

        {/* sitters' hands on the rim */}
        {[375, 500, 640, 780, 905].map((x, i) => (
          <ellipse
            key={i}
            cx={x}
            cy={524 + 14 * Math.sin(i * 1.7)}
            rx={26}
            ry={12}
            fill="none"
            stroke={C.bone}
            strokeWidth={2.5}
            opacity={0.5 + 0.12 * Math.sin(t * 2 + i)}
          />
        ))}

        {/* candle */}
        <GlowPath d="M628 478 L652 478 L652 436 L628 436 Z" color={C.bone} w={2.5} opacity={0.9} />
        <g transform={`translate(640 436) skewX(${flameSkew}) scale(1 ${flameSY}) translate(-640 -436)`}>
          <path
            d="M640 402 C652 420 652 430 640 438 C628 430 628 420 640 402 Z"
            fill={C.ember}
            opacity={0.95}
          />
          <circle cx={640} cy={424} r={22} fill={C.ember} opacity={0.18} />
        </g>

        {/* the presence above the table */}
        <circle cx={640} cy={250} r={orbR * 2.1} fill={C.spectral} opacity={0.05 + 0.06 * flare} />
        <circle cx={640} cy={250} r={orbR} fill={C.spectral} opacity={orbOp} />
        {/* rising wisps */}
        {[0, 1, 2].map((i) => {
          const p = wisp(i * 0.53);
          const y0 = 520 - p * 250;
          return (
            <path
              key={i}
              d={`M${560 + i * 80} ${y0} q ${26 * Math.sin(t * 2 + i)} -34 ${-14 * Math.cos(t * 1.4 + i)} -64`}
              fill="none"
              stroke={C.spectral}
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={0.5 * (1 - p) * (0.5 + 0.5 * flare + 0.3)}
            />
          );
        })}
      </Svg>
    </Shell>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 4 — the war swallows the evidence. Ash, a dying red glow.     */
/* ------------------------------------------------------------------ */
export const WarScene: React.FC<{from: number; to: number}> = ({from, to}) => {
  const t = useT();
  const local = Math.max(0, t - from);
  const die = interpolate(local, [0, to - from], [0.16, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <Shell from={from} to={to} camFrom={1.0} camTo={1.03} bg={'#030406'}>
      <Svg>
        {/* dying ember horizon */}
        <ellipse cx={640} cy={760} rx={700} ry={190} fill={C.blood} opacity={die} />
        {/* falling ash */}
        {Array.from({length: 30}).map((_, i) => {
          const x = prand(i, 11) * W;
          const speed = 26 + prand(i, 12) * 40;
          const y = ((prand(i, 13) * H + local * speed) % (H + 40)) - 20;
          const sway = 18 * Math.sin(t * 0.9 + i);
          return (
            <circle
              key={i}
              cx={x + sway}
              cy={y}
              r={1 + prand(i, 14) * 2}
              fill={C.bone}
              opacity={0.12 + prand(i, 15) * 0.25}
            />
          );
        })}
        {/* a faint outline of the lost file, sinking */}
        <g
          transform={`translate(640 ${400 + local * 26}) rotate(${local * 5})`}
          opacity={Math.max(0, 0.35 - local * 0.09)}
        >
          <rect x={-70} y={-48} width={140} height={96} fill="none" stroke={C.fog} strokeWidth={2.5} />
          <GlowPath d="M-48 -22 L48 -22 M-48 0 L48 0 M-48 22 L20 22" color={C.fog} w={1.6} opacity={0.8} />
        </g>
      </Svg>
    </Shell>
  );
};

/* ------------------------------------------------------------------ */
/* End card — the door, the name, fade to black.                       */
/* ------------------------------------------------------------------ */
export const EndCard: React.FC<{from: number; to: number}> = ({from, to}) => {
  const t = useT();
  if (t < from || t > to + 0.1) return null;
  const fadeIn = clamp01((t - from) / 0.5);
  const fadeOut = clamp01((to - t) / 0.7);
  const breathe = 1 + 0.01 * Math.sin(t * 2.0);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.abyss,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: Math.min(fadeIn, fadeOut),
      }}
    >
      <div style={{transform: `scale(${breathe * 0.92})`}}>
        <Logo313 t={10} width={250} />
      </div>
    </AbsoluteFill>
  );
};
