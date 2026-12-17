# Audit UI — Phase 3.3

- `components.json` was absent. The project already used Radix Dialog and a custom CVA button; Tailwind 4 and semantic palette tokens existed.
- Authentication and search/filter forms repeated native controls and classes. Better Auth client flows remain client components; catalogue pages remain server components. Search and Comptoir GET forms now use `next/form`.
- Account menu and mobile navigation use native `<details>`; they remain accessible semantic HTML pending interaction-specific review. The development showcase had a directly styled Radix Dialog and remains development-only.
- The root header Suspense fallback was null; it now has a stable height. Route loading boundaries have skeletons. Database errors propagate to the existing error boundary rather than masquerading as empty results.
- The account page is read-only; profile updates, publishing and payments are outside Phase 3.3. No mutation-success toast is shown for an operation that does not exist.
- Browser-backed auth and responsive checks require a running development database and mail delivery; they were not automated in this pass.
