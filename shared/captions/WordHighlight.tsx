import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

export type TimedWord = {word: string; start: number; end: number};

export type CaptionPage = {
  words: TimedWord[];
  start: number;
  end: number;
};

const SENTENCE_END = /[.!؟?…]$/;

/**
 * Split timed words into caption pages. A page ends at sentence punctuation,
 * after maxWords words, or when a pause longer than maxGap seconds follows.
 */
export const paginateWords = (
  words: TimedWord[],
  {maxWords = 5, maxGap = 0.7}: {maxWords?: number; maxGap?: number} = {}
): CaptionPage[] => {
  const pages: CaptionPage[] = [];
  let cur: TimedWord[] = [];
  for (const w of words) {
    const prev = cur[cur.length - 1];
    if (
      cur.length > 0 &&
      (cur.length >= maxWords ||
        (prev && w.start - prev.end > maxGap) ||
        (prev && SENTENCE_END.test(prev.word)))
    ) {
      pages.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length > 0) {
    pages.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
  }
  return pages;
};

/**
 * RTL word-by-word karaoke captions for Arabic narration.
 * The word being spoken right now lights up; spoken words stay bright;
 * upcoming words stay dim.
 */
export const WordHighlight: React.FC<{
  words: TimedWord[];
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number | string;
  activeColor?: string;
  spokenColor?: string;
  upcomingColor?: string;
  maxWordsPerPage?: number;
  bottom?: number;
  holdSeconds?: number;
  /** Optional per-word class, e.g. a theme marking danger/spectral words. */
  classifyWord?: (word: string) => 'danger' | 'spectral' | null;
  dangerColor?: string;
  spectralColor?: string;
}> = ({
  words,
  fontFamily = 'Cairo, "Noto Kufi Arabic", sans-serif',
  fontSize = 54,
  fontWeight = 900,
  activeColor = '#ffbf3f',
  spokenColor = '#ffffff',
  upcomingColor = 'rgba(255,255,255,0.42)',
  maxWordsPerPage = 5,
  bottom = 90,
  holdSeconds = 0.35,
  classifyWord,
  dangerColor = '#E5484D',
  spectralColor = '#2DD4BF',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const pages = useMemo(
    () => paginateWords(words, {maxWords: maxWordsPerPage}),
    [words, maxWordsPerPage]
  );

  // Last matching page wins: when the next page's first word starts, it takes
  // over even if the previous page is still inside its hold window.
  let pageIndex = -1;
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    if (t >= p.start - 0.08 && t <= p.end + holdSeconds) pageIndex = i;
  }
  if (pageIndex === -1) return null;
  const page = pages[pageIndex];

  const fadeFrames = Math.round(fps * 0.18);
  const inFrame = Math.round((page.start - 0.08) * fps);
  const outFrame = Math.round((page.end + holdSeconds) * fps);
  const opacity = interpolate(
    frame,
    [inFrame, inFrame + fadeFrames, outFrame - fadeFrames, outFrame],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        bottom,
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'baseline',
        gap: '0.28em',
        direction: 'rtl',
        opacity,
        fontFamily,
        fontWeight,
        fontSize,
        lineHeight: 1.55,
        textAlign: 'center',
      }}
    >
      {page.words.map((w, i) => {
        const isActive = t >= w.start && t <= w.end;
        const isSpoken = t > w.end;
        let color = isActive ? activeColor : isSpoken ? spokenColor : upcomingColor;
        const cls = classifyWord ? classifyWord(w.word) : null;
        if (isActive && cls === 'danger') color = dangerColor;
        if (isActive && cls === 'spectral') color = spectralColor;
        const scale = isActive
          ? interpolate(t, [w.start, Math.min(w.end, w.start + 0.12)], [1, 1.12], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          : 1;
        return (
          <span
            key={i}
            style={{
              color,
              display: 'inline-block',
              transform: `scale(${scale})`,
              textShadow: isActive
                ? `0 0 22px ${color}55, 0 2px 6px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,0.9)`
                : '0 2px 6px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,0.9)',
              transition: 'color 80ms linear',
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
