# Quiosk agent guidance

- Treat `references/client-maquette/` as functional evidence, not production code or factual business data.
- Keep public copy in French. Use the tokens in `src/app/globals.css`; avoid repeated brand hex literals.
- Prefer Server Components. Add Client Components only for interactions that require browser state.
- Do not expose admin analytics without authorization, or simulate payments, ownership, subscription entitlements, or author payouts as real functionality.
- Before delivery run `pnpm lint`, `pnpm typecheck`, and `pnpm build`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Phase 3

- Ne jamais exécuter migration ou seed avant vérification explicite de la cible de développement Neon.
- Le catalogue fictif est réservé au seed ; les requêtes publiques utilisent Prisma et `PUBLISHED`.
- Les rôles et favoris sont vérifiés côté serveur à partir de la session, pas des paramètres navigateur.

## UI architecture (Phase 3.3 onward)

- Prefer official shadcn/ui Radix primitives for common interactive controls. Check `src/components/ui/` before creating one; add missing primitives from the official registry. Document justified exceptions; do not recreate generic dialogs, selects, notifications, loaders, or form primitives.
- Preserve semantic HTML, server-first React architecture, and Next.js-native Form, Server Actions, loading.tsx and Suspense where appropriate. Prefer Field-based composition, Zod server validation, Sonner for confirmed mutation feedback, and Skeleton/Spinner for meaningful pending states.
- Use Tailwind semantic tokens from `src/app/globals.css`; preserve Quiosk branding and French public copy.

## Maquette A — cohérence visuelle

- Réutiliser `--primary-gradient` et `--progress-gradient` de `src/app/globals.css` ; ne pas recopier les couleurs de marque dans les pages.
- Utiliser `Button`/`buttonVariants` pour les actions, et `ReadingProgress` pour les pourcentages réellement connus. Ne pas calculer de progression sur un total de pages supposé.
- Préserver les panneaux bordeaux à bordure lie-de-vin, rayon 20 px, et les grilles qui restent lisibles à 320 px.

## Conventions de présentation administrative

- Utiliser `src/components/administration/admin-table.tsx` pour les panneaux et la pagination des listes, avec filtres et tris côté serveur conservés dans l’URL.
- Utiliser les variantes sémantiques de `Badge` et les badges métier de `src/components/administration/status-badges.tsx` pour les états ; ne jamais présenter un badge comme un bouton.
- Toute valeur Prisma affichée doit passer par les mappings exhaustifs de `src/lib/i18n/fr.ts`. Conserver les codes anglais en base, dans les URL et les actions. Afficher les dates en `Africa/Algiers` et les montants en DA.
