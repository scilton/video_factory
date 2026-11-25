import React from 'react';
import {AbsoluteFill, staticFile, useVideoConfig, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {WordHighlight, TimedWord} from '../../../shared/captions/WordHighlight';
import {theme} from '../theme';
import {ColdOpen} from './components/Logo313';
import {
  FarmScene,
  InterrogationScene,
  SeanceScene,
  WarScene,
  EndCard,
} from './components/scenes';
import wordsJson from '../words.json';

loadFont({family: 'Cairo', url: staticFile('fonts/Cairo-900.ttf'), format: 'truetype', weight: '900'});
loadFont({family: 'Cairo', url: staticFile('fonts/Cairo-700.ttf'), format: 'truetype', weight: '700'});

const C = theme.colors;
const CAP = theme.captions;
const INTRO = theme.timing.intro; // seconds of cold open before narration

const raw = wordsJson as TimedWord[];
// Shift the whole narration past the cold open.
const words = raw.map((w) => ({...w, start: w.start + INTRO, end: w.end + INTRO}));

const at = (sub: string): number => {
  const w = raw.find((x) => x.word.includes(sub));
  return (w ? w.start : 0) + INTRO;
};
const endAt = (sub: string): number => {
  const w = raw.find((x) => x.word.includes(sub));
  return (w ? w.end : 0) + INTRO;
};

const classifyWord = (word: string): 'danger' | 'spectral' | null => {
  if ((CAP.dangerWords as readonly string[]).includes(word)) return 'danger';
  if ((CAP.spectralWords as readonly string[]).includes(word)) return 'spectral';
  return null;
};

export const Video: React.FC = () => {
  const {durationInFrames, fps} = useVideoConfig();
  const total = durationInFrames / fps;

  // Scene boundaries follow the narration (all in video time).
  const foundDead = endAt('مقتولين'); // scene 1 -> 2
  const noEvidence = endAt('دليل'); // scene 2 -> 3
  const killer = endAt('القاتل'); // scene 3 -> 4
  const narrationEnd = words.length > 0 ? words[words.length - 1].end : INTRO;

  return (
    <AbsoluteFill style={{backgroundColor: C.abyss}}>
      <FarmScene
        from={INTRO - 0.2}
        to={foundDead}
        dangerFrom={at('ولقوا')}
        dangerTo={foundDead + 0.4}
      />
      <InterrogationScene
        from={foundDead - 0.2}
        to={noEvidence}
        hundredFrom={at('أكتر')}
        hundredTo={endAt('شخص') + 0.3}
      />
      <SeanceScene
        from={noEvidence - 0.2}
        to={killer}
        flareFrom={at('يسألوهم')}
        flareTo={killer}
      />
      <WarScene from={killer - 0.2} to={narrationEnd + 0.25} />
      <EndCard from={narrationEnd + 0.25} to={total} />

      {/* Caption legibility gradient + vignette */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,7,10,0.2) 0%, rgba(5,7,10,0) 30%, rgba(5,7,10,0) 55%, rgba(5,7,10,0.72) 100%)',
          pointerEvents: 'none',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(5,7,10,0) 52%, rgba(5,7,10,0.5) 100%)',
          pointerEvents: 'none',
        }}
      />

      <WordHighlight
        words={words}
        bottom={36}
        fontSize={54}
        maxWordsPerPage={5}
        activeColor={CAP.activeColor}
        spokenColor={CAP.spokenColor}
        upcomingColor={CAP.upcomingColor}
        classifyWord={classifyWord}
        dangerColor={CAP.dangerColor}
        spectralColor={CAP.spectralColor}
      />

      <ColdOpenLayer episodeTitle="الحلقة ١ — هينتركايفك" />
      <Grain />
    </AbsoluteFill>
  );
};

// Living film grain: reseeded every frame.
import {prand} from './components/GlowPath';
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={1280} height={720} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {Array.from({length: 36}).map((_, i) => (
        <rect
          key={i}
          x={prand(i, frame * 0.37) * 1280}
          y={prand(i + 137, frame * 0.61) * 720}
          width={2.2}
          height={2.2}
          fill="#ffffff"
          opacity={0.045}
        />
      ))}
    </svg>
  );
};

// Separate layer so the open sits above everything and fades after INTRO.
const ColdOpenLayer: React.FC<{episodeTitle: string}> = ({episodeTitle}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t > INTRO + 0.1) return null;
  return <ColdOpen t={t} duration={INTRO} episodeTitle={episodeTitle} />;
};
