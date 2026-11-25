import React from 'react';
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {WordHighlight, TimedWord} from '../../../shared/captions/WordHighlight';
import wordsJson from '../words.json';

loadFont({
  family: 'Cairo',
  url: staticFile('fonts/Cairo-900.ttf'),
  format: 'truetype',
  weight: '900',
});
loadFont({
  family: 'Cairo',
  url: staticFile('fonts/Cairo-700.ttf'),
  format: 'truetype',
  weight: '700',
});

const words = wordsJson as TimedWord[];

// Scene 2 starts when the narration moves to the police investigation.
const scene2Word = words.find((w) => w.word.includes('البوليس'));
const SCENE2_START = scene2Word ? Math.max(0, scene2Word.start - 0.25) : 10;

const Scene: React.FC<{
  src: string;
  from: number;
  to: number;
  fade?: number;
  zoomFrom?: number;
  zoomTo?: number;
}> = ({src, from, to, fade = 0.8, zoomFrom = 1, zoomTo = 1.1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < from - fade || t > to + fade) return null;
  const opacity = interpolate(
    t,
    [from - fade, from, to, to + fade],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );
  const scale = interpolate(t, [Math.max(0, from - fade), to + fade], [zoomFrom, zoomTo], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{opacity}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale})`,
          filter: 'brightness(0.82) saturate(0.88) contrast(1.06)',
        }}
      />
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  const {durationInFrames, fps} = useVideoConfig();
  const total = durationInFrames / fps;

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Scene src="scenes/bg1.jpg" from={0} to={SCENE2_START} zoomFrom={1.02} zoomTo={1.14} />
      <Scene
        src="scenes/bg2.jpg"
        from={SCENE2_START}
        to={total + 1}
        zoomFrom={1.12}
        zoomTo={1.0}
      />

      {/* Darkening gradient behind the captions */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.78) 100%)',
        }}
      />

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)',
        }}
      />

      <WordHighlight words={words} bottom={92} fontSize={56} maxWordsPerPage={5} />
    </AbsoluteFill>
  );
};
