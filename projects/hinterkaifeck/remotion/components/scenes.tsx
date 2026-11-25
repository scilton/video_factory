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
/* Scene 1 — the farm at night: walkers approach, a crow crosses,      */
/* foreground fence parallax, screen shake on the discovery.           */
/* ------------------------------------------------------------------ */

const Walker: React.FC<{x: number; bob: number; sway: number; flip?: number}> = ({x, bob, sway, flip = 1}) => (
  <g transform={`translate(${x} ${566 + bob}) scale(${flip * 0.92} 0.92)`}>
    {/* cloak + head silhouette */}
    <path d="M-16 0 L-11 -58 Q0 -70 11 -58 L16 0 Z" fill="#03050A" stroke={C.fog} strokeWidth={1.6} opacity={0.97} />
    <circle cx={0} cy={-66} r={9} fill="#03050A" stroke={C.fog} strokeWidth={1.6} />
    {/* lantern in hand, swinging */}
    <g transform={`rotate(${sway} 14 -44)`}>
      <line x1={14} y1={-44} x2={20} y2={-28} stroke={C.fog} strokeWidth={1.6} />
      <circle cx={21} cy={-22} r={15} fill={C.ember} opacity={0.22} />
      <circle cx={21} cy={-22} r={5.5} fill={C.ember} opacity={0.95} />
    </g>
    {/* light pool at feet */}
    <ellipse cx={22} cy={2} rx={42} ry={7} fill={C.ember} opacity={0.10} />
  </g>
);

export const FarmScene: React.FC<{
  from: number;
  to: number;
  dangerFrom: number; // "ولقوا الستة مقتولين" begins (video time)
  dangerTo: number;
}> = ({from, to, dangerFrom, dangerTo}) => {
  const t = useT();
  const local = t - from;

  const flick = 0.45 + 0.22 * Math.sin(t * 7.3) + 0.12 * Math.sin(t * 23.7);
  const danger = clamp01((t - dangerFrom) / 0.5) * clamp01((dangerTo - t) / 0.6);
  const pulse = 0.5 + 0.5 * Math.sin((t - dangerFrom) * 9);
  const winOp = flick * (1 - danger) + (0.35 + 0.65 * pulse) * danger;
  const winColor = danger > 0.35 ? C.danger : C.ember;

  // screen shake while the danger beat lands
  const shake = danger * 3.2;
  const shX = shake * Math.sin(t * 47);
  const shY = shake * Math.cos(t * 39);

  // two neighbors with lanterns walk toward the house
  const walkP = clamp01((local - 0.6) / 5.2);
  const w1x = interpolate(walkP, [0, 1], [-70, 330]);
  const w2x = interpolate(clamp01((local - 1.3) / 5.2), [0, 1], [-110, 268]);
  const bob1 = -3 * Math.abs(Math.sin(t * 5.4));
  const bob2 = -3 * Math.abs(Math.sin(t * 5.4 + 1.3));

  // crow crosses the sky once
  const crowP = clamp01((local - 2.2) / 3.2);
  const crowX = interpolate(crowP, [0, 1], [1340, -120]);
  const crowY = 150 + 34 * Math.sin(crowP * 9);
  const flap = 14 * Math.sin(t * 13);
  const crowOp = crowP > 0 && crowP < 1 ? 0.85 : 0;

  const fogX1 = 90 * Math.sin(t * 0.21);
  const fogX2 = -110 * Math.sin(t * 0.16 + 2);
  const fenceX = -((local * 55) % 260);

  return (
    <Shell from={from} to={to} camFrom={1.0} camTo={1.08}>
      <AbsoluteFill style={{transform: `translate(${shX}px, ${shY}px)`}}>
        <Svg>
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
          <circle cx={1035} cy={128} r={86} fill={C.bone} opacity={0.07} />
          <circle cx={1035} cy={128} r={54} fill={C.bone} opacity={0.5} />
          <circle cx={1018} cy={116} r={10} fill={C.abyss} opacity={0.25} />
          <circle cx={1052} cy={142} r={7} fill={C.abyss} opacity={0.2} />

          <GlowPath d={`M0 566 L${W} 566`} color={C.fog} w={2.5} opacity={0.7} />

          {/* farm house */}
          <GlowPath d="M420 566 L420 430 L610 430 L610 566" color={C.ember} w={3.5} />
          <GlowPath d="M398 432 L515 336 L632 432" color={C.ember} w={3.5} />
          <GlowPath d="M495 566 L495 486 L540 486 L540 566" color={C.ember} w={2.5} opacity={0.85} />
          <rect x={556} y={456} width={30} height={26} fill={winColor} opacity={winOp} />
          <GlowPath d="M556 456 L586 456 L586 482 L556 482 Z" color={winColor} w={2} opacity={0.9} />
          <rect x={442} y={456} width={30} height={26} fill={winColor} opacity={winOp * 0.55} />
          <GlowPath d="M442 456 L472 456 L472 482 L442 482 Z" color={winColor} w={2} opacity={0.7} />
          <GlowPath d="M690 566 L690 480 L790 480 L790 566 M676 482 L740 430 L804 482" color={C.fog} w={2.5} opacity={0.55} />

          {/* swaying pines */}
          {[
            {x: 880, s: 1.0},
            {x: 962, s: 0.78},
            {x: 1042, s: 1.18},
            {x: 1130, s: 0.9},
          ].map(({x, s}, i) => (
            <g key={i} opacity={0.8} transform={`skewX(${1.6 * Math.sin(t * 0.9 + i)}) translate(${-1.6 * Math.sin(t * 0.9 + i) * 4} 0)`}>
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

          {/* the neighbors approach, lanterns swinging */}
          <Walker x={w1x} bob={bob1} sway={9 * Math.sin(t * 3.1)} />
          <Walker x={w2x} bob={bob2} sway={9 * Math.sin(t * 3.1 + 0.9)} />

          {/* crow */}
          <g transform={`translate(${crowX} ${crowY})`} opacity={crowOp}>
            <path d={`M0 0 Q11 ${-flap} 24 0`} fill="none" stroke={C.fog} strokeWidth={2.5} strokeLinecap="round" />
            <path d={`M24 0 Q35 ${-flap} 48 0`} fill="none" stroke={C.fog} strokeWidth={2.5} strokeLinecap="round" />
            <circle cx={24} cy={0} r={3} fill={C.fog} />
          </g>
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

        {/* foreground fence, fast parallax */}
        <Svg>
          {[-1, 0, 1, 2, 3, 4, 5].map((k) => (
            <g key={k} transform={`translate(${fenceX + k * 260} 0)`}>
              <rect x={0} y={636} width={14} height={84} fill="#02040A" opacity={0.92} />
              <rect x={-60} y={656} width={260} height={4} fill="#02040A" opacity={0.85} />
            </g>
          ))}
        </Svg>

        <AbsoluteFill style={{backgroundColor: C.blood, opacity: 0.10 * danger * pulse}} />
      </AbsoluteFill>
    </Shell>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 2 — interrogation: bigger lamp swing, wall clock, a photo     */
/* slides itself across the table, a sheet drifts off the edge.        */
/* ------------------------------------------------------------------ */
export const InterrogationScene: React.FC<{
  from: number;
  to: number;
  hundredFrom: number;
  hundredTo: number;
}> = ({from, to, hundredFrom, hundredTo}) => {
  const t = useT();
  const local = t - from;
  const swing = 10 * Math.sin(local * 1.05) * Math.exp(-local * 0.05);
  const rad = (swing * Math.PI) / 180;
  const bulbX = 640 + 210 * Math.sin(rad);
  const bulbY = 168 - 40 * (1 - Math.cos(rad));
  const coneOp = 0.055 + 0.02 * Math.sin(t * 3.1);

  const hundOp = clamp01((t - hundredFrom) / 0.4) * clamp01((hundredTo - t) / 0.5);

  // the photo slides across the table on its own
  const slide = interpolate(local, [1.2, 2.9], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const photoX = interpolate(slide, [0, 1], [860, 596]);
  const photoR = interpolate(slide, [0, 1], [10, -3]);

  // a loose sheet drifts off the table edge, looping
  const sheetP = (local % 4.2) / 4.2;
  const sheetY = interpolate(sheetP, [0, 1], [520, 660]);
  const sheetX = 340 - 60 * sheetP;
  const sheetOp = sheetP < 0.12 ? 0 : 0.75 * (1 - sheetP);

  // wall clock, hand creeping
  const clockA = local * 24;

  return (
    <Shell from={from} to={to} camFrom={1.04} camTo={1.0} bg={C.charcoal}>
      <Svg>
        <rect x={0} y={0} width={W} height={H} fill={C.charcoal} />

        {/* wall clock */}
        <GlowCircle cx={1082} cy={150} r={42} color={C.fog} w={2.5} opacity={0.75} />
        <line
          x1={1082}
          y1={150}
          x2={1082 + 30 * Math.sin((clockA * Math.PI) / 180)}
          y2={150 - 30 * Math.cos((clockA * Math.PI) / 180)}
          stroke={C.bone}
          strokeWidth={3}
          opacity={0.85}
        />
        <circle cx={1082} cy={150} r={3.5} fill={C.bone} opacity={0.9} />

        {/* swinging lamp */}
        <line x1={640} y1={-10} x2={bulbX} y2={bulbY - 26} stroke={C.fog} strokeWidth={3} opacity={0.8} />
        <GlowPath
          d={`M${bulbX - 34} ${bulbY - 24} L${bulbX + 34} ${bulbY - 24} L${bulbX + 20} ${bulbY + 4} L${bulbX - 20} ${bulbY + 4} Z`}
          color={C.ember}
          w={3}
        />
        <circle cx={bulbX} cy={bulbY + 16} r={10} fill={C.ember} opacity={0.9} />
        <circle cx={bulbX} cy={bulbY + 16} r={26} fill={C.ember} opacity={0.22} />
        <polygon
          points={`${bulbX - 8},${bulbY + 22} ${bulbX + 8},${bulbY + 22} ${bulbX + 210},560 ${bulbX - 210},560`}
          fill={C.ember}
          opacity={coneOp}
        />

        {/* table */}
        <GlowPath d="M330 566 L950 566" color={C.bone} w={3} opacity={0.85} />
        <GlowPath d="M400 566 L392 640 M880 566 L888 640" color={C.bone} w={3} opacity={0.5} />
        <g transform="rotate(-4 560 540)">
          <GlowPath d="M500 512 L626 512 L626 560 L500 560 Z" color={C.bone} w={2.5} opacity={0.8} />
          <GlowPath d="M514 528 L610 528 M514 540 L610 540 M514 552 L588 552" color={C.fog} w={1.6} opacity={0.7} />
        </g>
        <GlowPath d="M860 528 L892 528 L888 560 L864 560 Z" color={C.fog} w={2.5} opacity={0.7} />
        <path d="M892 532 q16 4 0 16" fill="none" stroke={C.fog} strokeWidth={2.5} opacity={0.7} />

        {/* the sliding photo */}
        <g transform={`translate(${photoX} 548) rotate(${photoR})`} opacity={0.9}>
          <rect x={-34} y={-24} width={68} height={44} fill="#0B0F16" stroke={C.bone} strokeWidth={2.5} />
          <circle cx={0} cy={-6} r={9} fill="none" stroke={C.fog} strokeWidth={2} />
          <GlowPath d="M-22 12 Q0 -2 22 12" color={C.fog} w={2} opacity={0.8} />
        </g>

        {/* drifting sheet */}
        <g transform={`translate(${sheetX} ${sheetY}) rotate(${-30 * sheetP})`} opacity={sheetOp}>
          <rect x={-26} y={-18} width={52} height={36} fill="none" stroke={C.fog} strokeWidth={2} />
        </g>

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
/* Scene 3 — the séance: orb ascends with rings, trembling hands,      */
/* the table knocks.                                                   */
/* ------------------------------------------------------------------ */
const KNOCKS = [4.06, 4.76, 5.51]; // local seconds, synced to the SFX knocks

export const SeanceScene: React.FC<{
  from: number;
  to: number;
  flareFrom: number;
  flareTo: number;
}> = ({from, to, flareFrom, flareTo}) => {
  const t = useT();
  const local = t - from;

  const flameSY = 1 + 0.16 * Math.sin(t * 13) + 0.07 * Math.sin(t * 29);
  const flameSkew = 3.2 * Math.sin(t * 9.1);
  const flare = clamp01((t - flareFrom) / 0.6) * clamp01((flareTo - t) / 0.8);
  const rise = clamp01(local / 3.2);
  const orbCy = 310 - 70 * rise;
  const orbOp = 0.22 + 0.1 * Math.sin(t * 1.7) + 0.35 * flare;
  const orbR = 42 + 6 * Math.sin(t * 1.3) + 26 * flare;
  const wisp = (ph: number): number => clamp01(((local * 0.35 + ph) % 1.6) / 1.6);

  // table jump on each knock
  let knockY = 0;
  for (const k of KNOCKS) {
    const dtk = local - k;
    if (dtk > 0) knockY += -5 * Math.exp(-dtk * 9) * Math.cos(dtk * 26);
  }

  return (
    <Shell from={from} to={to} camFrom={1.0} camTo={1.05} bg={'#070B10'}>
      <Svg>
        {/* expanding rings from the presence */}
        {[0, 1].map((k) => {
          const r = ((local * 34 + k * 46) % 92) + 10;
          return (
            <circle
              key={k}
              cx={640}
              cy={orbCy}
              r={r}
              fill="none"
              stroke={C.spectral}
              strokeWidth={1.8}
              opacity={(1 - r / 104) * 0.30 * (0.45 + flare)}
            />
          );
        })}

        <g transform={`translate(0 ${knockY})`}>
          {/* round table */}
          <ellipse cx={640} cy={540} rx={285} ry={64} fill="none" stroke={C.ember} strokeWidth={3} opacity={0.85} />
          <ellipse cx={640} cy={540} rx={285} ry={64} fill={C.ember} opacity={0.045} />
          <GlowPath d="M560 596 L548 672 M720 596 L732 672" color={C.ember} w={3} opacity={0.5} />

          {/* trembling hands */}
          {[375, 500, 640, 780, 905].map((x, i) => (
            <ellipse
              key={i}
              cx={x + 1.6 * Math.sin(t * 17 + i * 2.1)}
              cy={524 + 14 * Math.sin(i * 1.7) + 1.2 * Math.sin(t * 13 + i)}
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
        </g>

        {/* the presence */}
        <circle cx={640} cy={orbCy} r={orbR * 2.1} fill={C.spectral} opacity={0.05 + 0.06 * flare} />
        <circle cx={640} cy={orbCy} r={orbR} fill={C.spectral} opacity={orbOp} />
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
/* Scene 4 — the war: sweeping searchlights, flak bursts, fast ash,    */
/* smoke where the candle died.                                        */
/* ------------------------------------------------------------------ */
export const WarScene: React.FC<{from: number; to: number}> = ({from, to}) => {
  const t = useT();
  const local = Math.max(0, t - from);
  const die = interpolate(local, [0, to - from], [0.16, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // smoke wisp where the candle blew out (first ~2s)
  const smokeOp = clamp01(1 - local / 2.2) * 0.5;

  return (
    <Shell from={from} to={to} camFrom={1.0} camTo={1.03} bg={'#030406'}>
      <Svg>
        <ellipse cx={640} cy={760} rx={700} ry={190} fill={C.blood} opacity={die} />

        {/* searchlights sweeping the sky */}
        {[0, 1].map((i) => {
          const a = 26 * Math.sin(t * 0.45 + i * 2.2);
          const bx = i === 0 ? 120 : 1160;
          return (
            <g key={i} transform={`rotate(${a} ${bx} 760)`} opacity={0.05}>
              <polygon points={`${bx},760 ${bx - 46},760 ${bx - 150},0 ${bx - 60},0`} fill={C.bone} />
            </g>
          );
        })}

        {/* distant flak bursts */}
        {[0, 1, 2].map((i) => {
          const cyc = ((local * 0.8 + i * 0.53) % 1.7) / 1.7;
          const op = Math.exp(-cyc * 5) * 0.55;
          const fx = [290, 760, 1060][i];
          const fy = [610, 585, 630][i];
          return (
            <g key={i} opacity={op}>
              <circle cx={fx} cy={fy} r={26 + 40 * cyc} fill={C.danger} opacity={0.5} />
              <circle cx={fx} cy={fy} r={10 + 18 * cyc} fill={C.ember} opacity={0.8} />
            </g>
          );
        })}

        {/* fast falling ash */}
        {Array.from({length: 42}).map((_, i) => {
          const x = prand(i, 11) * W;
          const speed = 46 + prand(i, 12) * 70;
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

        {/* smoke where the flame died */}
        {[0, 1].map((i) => {
          const p = clamp01((local * 0.5 + i * 0.4) % 1.2 / 1.2);
          return (
            <path
              key={i}
              d={`M${620 + i * 40} ${430 - p * 150} q ${22 * Math.sin(t * 1.8 + i)} -40 ${-12 * Math.cos(t * 1.2 + i)} -74`}
              fill="none"
              stroke={C.fog}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={smokeOp * (1 - p)}
            />
          );
        })}

        {/* the lost file, sinking */}
        <g
          transform={`translate(640 ${400 + local * 30}) rotate(${local * 7})`}
          opacity={Math.max(0, 0.35 - local * 0.085)}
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
