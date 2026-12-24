# Wave 6 T5 · 24 December 2026

Local verification on Node 22.24.0 with placeholder credentials. The first parallel run hit the 5-second timeout in the Jobs and IBM suites. The full rerun used four workers with unchanged tests and timeouts.

```text
VITEST_MAX_WORKERS=4 npm run check
found 0 vulnerabilities
✅ Content gate passed — all files in content/<source>/ are valid.
 Test Files  151 passed (151)
      Tests  1961 passed (1961)
✓ Generating static pages using 11 workers (1219/1219) in 17.5s
exit 0

npx tsc --noEmit
exit 0

bash scripts/test-migration-046.sh
046 applied twice: one hourly job, permissions, expiry boundaries and daily counter passed
```

The SQL test used a temporary PostgreSQL 17.7 cluster with pg_cron 1.6.7. It inspected the scheduled command and called the function directly. It did not wait for a clock tick. No live database changes.

## Signed-out Chromium checks

The built app served both API requests below. Browser tests intercepted analytics requests locally and counted them without sending data to a real database. Signed-in dashboard data was not exercised.

```text
legacy opt-in /api/track => 204
legacy opt-in /api/auth/attribution => 204
375 PASS | cookies, visa, privacy: overflow=0 pageErrors=0 | before opt-in=0 accepted=1 after withdrawal=0 | sign-in sheet accessible before consent
641 PASS | cookies, visa, privacy: overflow=0 pageErrors=0 | before opt-in=0 accepted=1 after withdrawal=0
1280 PASS | cookies, visa, privacy: overflow=0 pageErrors=0 | before opt-in=0 accepted=1 after withdrawal=0
375-dark PASS | cookies, visa, privacy: overflow=0 pageErrors=0 | before opt-in=0 accepted=1 after withdrawal=0
```

| Screen | 375 px | 375 px dark | 641 px | 1280 px |
|---|---|---|---|---|
| Consent | [Light](consent-375.png) | [Dark](consent-375-dark.png) | [Tablet](consent-641.png) | [Desktop](consent-1280.png) |
| Application costs | [Light](visa-375.png) | [Dark](visa-375-dark.png) | [Tablet](visa-641.png) | [Desktop](visa-1280.png) |

[Sign-in sheet before consent](signin-375.png) · [Privacy and retention](retention-1280.png)

The Edge Runtime warning comes from the existing Apple icon and interview share-card routes. Vite also warns about a future change to config loading. Neither warning blocked the build.
