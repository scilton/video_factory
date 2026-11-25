import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {theme} from '../theme';
import words from '../words.json';

const FPS = 30;
const lastEnd = words.length > 0 ? words[words.length - 1].end : 0;
const DURATION = Math.ceil((theme.timing.intro + lastEnd + theme.timing.outro) * FPS);

export const Root: React.FC = () => {
  return (
    <Composition
      id="Video"
      component={Video}
      durationInFrames={DURATION}
      fps={FPS}
      width={1280}
      height={720}
    />
  );
};
