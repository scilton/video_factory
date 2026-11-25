# Themes: one visual identity per project

Every project in `projects/` owns its look through a `theme.ts` in its own
folder. Themes are NOT shared between projects: each channel (e.g. غرفة 313)
has its own style, colors, caption treatment and logo, and other projects
will get different ones.

A project opts in by setting `"theme"` in its `project.json` and importing
the file from its Remotion code:

```ts
import {theme} from '../theme';
```

What belongs in a project theme:

- `colors` — the project palette (see `projects/hinterkaifeck/theme.ts` for
  the Room 313 nocturnal Glow Sketch palette).
- `captions` — caption colors plus the `dangerWords` / `spectralWords` lists
  that recolor single words at the moment they are spoken.
- `timing.intro` / `timing.outro` — cold open and end card length. When
  `intro > 0`, set `"narration_offset_sec"` in `project.json` to the same
  value so `tools/render.sh` delays the narration past the open.
- Anything scene code needs that is identity, not mechanics.

What stays shared (in `shared/`): theme-agnostic components such as
`shared/captions/WordHighlight.tsx` and fonts. Shared components accept
theme values as props; they never import a project theme.
