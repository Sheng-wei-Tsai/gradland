# Deeper /learn practice for five junior roles · 25 December 2026

Fifteen distinct existing lessons now carry a junior task with sample input, a worked solution, expected output, a subtle failure, a fix check, a portfolio artefact and a trade-off. Shared skills count once. Progress IDs, quizzes and the scoter labs are unchanged. Adding `worked-practice` increases the checklist denominator.

| Role | Counted lessons | 375 px | 641 px |
| --- | --- | --- | --- |
| Frontend | `html-basics`, `rest-apis`, `web-performance` | [keyboard form](junior-frontend-375.png) | [keyboard form](junior-frontend-641.png) |
| Full stack | `nodejs-express`, `postgresql`, `nextjs` | [400/404/500](junior-fullstack-375.png) | [400/404/500](junior-fullstack-641.png) |
| Backend | `python-basics`, `fastapi`, `system-design-basics` | [claim body](junior-backend-375.png) | [claim body](junior-backend-641.png) |
| Data | `sql-advanced`, `airflow`, `dbt` | [refund copies](junior-data-engineer-375.png) | [refund copies](junior-data-engineer-641.png) |
| DevOps | `linux-cli`, `kubernetes`, `aws-fundamentals` | [health check](junior-devops-375.png) | [health check](junior-devops-641.png) |

The [641 px](junior-data-engineer-641.png) and [1280 px](junior-data-engineer-1280.png) data exercise, the Learn overview at [375 px](hub-375.png), [641 px](hub-641.png) and [1280 px](hub-1280.png), and the [sign-in sheet](signin-375.png) opened before cookie preferences.

## Local checks

Chrome, signed out, dummy Supabase and Stripe placeholders. Each counted lesson was expanded at 375 px and 641 px. Worked examples wrap (`pre-wrap`) and the page overflow stayed 0. Local fixtures in `__tests__/fixtures/learn-role-practice/` produced the expected workshop, booking, refund, payroll-day, dbt, pagination, roster, claim, lookup, save, readiness, IAM and CLS results.

```text
npm run check
found 0 vulnerabilities
✅ Content gate passed — all files in content/<source>/ are valid.
 Test Files  163 passed (163)
      Tests  2030 passed (2030)
✓ Compiled successfully
✓ Generating static pages using 11 workers (1220/1220)
```
