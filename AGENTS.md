# Constelocus — agent notes

Constelocus helps stargazers identify stars and constellations visible from their location and time.

## Stack

- React + TypeScript + Vite
- Tailwind CSS
- Night-vision UI: warm-obsidian tonal panels, inset sky viewport

## Product priorities

1. Accurate sky for lat/lon + date/time
2. Clear constellation shapes and “where to look” guidance
3. Night-vision-friendly UI (ember-coral / amber accents, tonal surfaces)

Do not invent a backend for v1 — catalogs and transforms are client-side.

## Testing

- Use Vitest; co-locate `*.test.ts` / `*.test.tsx` next to source
- Prioritize unit tests in `src/domain/` (observe, visibility, directions, projection)
- Do not require tests for pure presentational chrome or canvas pixels unless behavior is non-trivial
