# Learn · 24 December 2026

This version of `/learn` helps international graduates compare five junior IT roles in Australia. Each illustration identifies a role. The timeline shows its suggested study schedule. The cards use the skills, topics and dates in the current curriculum. The schedule does not predict a hiring outcome.

A topic contributes to the total whether it is reading material or a checklist item. The checklist counts distinct current items a learner has ticked in that path. For example, the frontend path has 67 topics and 35 checklist items. The data and DevOps paths currently have reading material only.

## Local review

| View | Light | Dark | With study tools |
| --- | --- | --- | --- |
| Phone | [375](learn-375-light.png) | [375](learn-375-dark.png) | [375](expanded-375-dark.png) |
| Narrow desktop | [641](learn-641-light.png) | [641](learn-641-dark.png) | [641](expanded-641-dark.png) |
| Desktop | [1280](learn-1280-light.png) | [1280](learn-1280-dark.png) | [1280](expanded-1280-dark.png) |

[Study tools shortcut](tools-1280-dark.png) · [Resume a path](continue-375-dark.png) · [Keyboard focus](focus-641-dark.png) · [Sign-in before cookie consent](signin-375-light.png)

The overview screenshots extend the viewport to the end of the main content to keep fixed navigation clear of the cards. The sign-in and resume screenshots use a 375 × 812 viewport.


## Checks

Local production build with placeholder credentials. No live database writes. The existing Vite configuration, Node localStorage and Edge Runtime warnings remain.

```text
VITEST_MAX_WORKERS=4 npm run check  exit 0
found 0 vulnerabilities
✅ Content gate passed — all files in content/<source>/ are valid.
 Test Files  155 passed (155)
      Tests  1975 passed (1975)
✓ Compiled successfully in 2.8s
  Finished TypeScript in 4.6s ...
✓ Generating static pages using 11 workers (1219/1219) in 17.7s
git diff --check  exit 0
```

Chromium checked 320, 375, 641, 768, 1024 and 1280 px in light and dark themes. All six tool pages returned HTTP 200. The sign-in sheet opened before cookie consent at 375 px.

To reproduce the navigation check, use the Study tools shortcut, return to the first card, press Enter, expand HTML & Semantic Markup and check the first item. Press Back. The index should show Continue and 1 of 35 checklist items done. This passed at 375, 641 and 1280 px in dark mode. Signed-in checks used a mocked account.
