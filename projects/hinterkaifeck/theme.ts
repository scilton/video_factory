/**
 * Room 313 (غرفة 313) — project theme.
 *
 * This theme belongs to THIS project only. Other channels/projects in the
 * factory get their own theme.ts with their own style and colors.
 * Shared, theme-agnostic components live in shared/.
 */
export const theme = {
  name: 'room313',
  channelName: 'غرفة 313',
  channelNameLatin: 'ROOM 313',

  colors: {
    abyss: '#05070A',
    charcoal: '#11151C',
    ember: '#E8930C', // light + eerie details
    spectral: '#2DD4BF', // anything supernatural
    blood: '#B91C1C',
    danger: '#E5484D', // bright blood for readable danger accents
    bone: '#D8D2C4',
    fog: '#6B7280',
  },

  fonts: {
    heading: 'Cairo',
    body: 'Cairo',
  },

  captions: {
    activeColor: '#E8930C',
    spokenColor: '#D8D2C4',
    upcomingColor: 'rgba(216,210,196,0.40)',
    dangerColor: '#E5484D',
    spectralColor: '#2DD4BF',
    // Words that turn blood-red at the moment they are spoken.
    dangerWords: ['مقتولين.', 'مقتولين'],
    // Words that glow spectral teal: the supernatural beat.
    spectralWords: ['لوسطاء', 'روحانيين', 'يسألوهم'],
  },

  // Seconds of logo cold-open before the narration starts, and of end card
  // after it ends. project.json carries narration_offset_sec to match intro.
  timing: {
    intro: 3.2,
    outro: 3.0,
  },
} as const;

export type Room313Theme = typeof theme;
