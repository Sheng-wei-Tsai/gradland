# Learn · 25 December 2026

The five paths share a tracker project and 12 reusable lessons. Each has a silent 20-second walkthrough, a text equivalent, three milestones and a role interview link. Skill progress remains separate. [Research and limitations](../../audits/2026-12-25-learn-hiring.md)

| Screen | 375 px | 641 px dark | 1280 px |
| --- | --- | --- | --- |
| Shared lessons | [Phone](hub-375.png) | [Narrow](hub-641.png) | [Desktop](hub-1280.png) |
| Backend project | [Phone](project-375.png) | [Narrow](project-641.png) | [Desktop](project-1280.png) |
| Data lab feedback | [Phone](lab-375.png) | [Narrow](lab-641.png) | [Desktop](lab-1280.png) |

[Sign-in before consent](signin-375.png). Project and lab captures use extra viewport height to keep fixed navigation clear. Chrome checked playback, milestone targets, first lab feedback and horizontal overflow on each path. No signed-in database calls were tested.

The first build lacked Supabase settings. With placeholder Supabase and Stripe configuration, VITEST_MAX_WORKERS=4 npm run check exited 0. Existing Vite configuration, Node localStorage and Edge Runtime warnings remain.

```text
found 0 vulnerabilities
✅ Content gate passed — all files in content/<source>/ are valid.
 Test Files  156 passed (156)
      Tests  1980 passed (1980)
✓ Compiled successfully in 942ms
  Finished TypeScript in 3.0s ...
✓ Generating static pages using 11 workers (1219/1219) in 14.2s
375px OK · 5 videos, 15 milestone links, 5 quiz responses
641px OK · 5 videos, 15 milestone links, 5 quiz responses
1280px OK · 5 videos, 15 milestone links, 5 quiz responses
git diff --check  exit 0
```
