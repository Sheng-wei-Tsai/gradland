# Database & content rules

> Detail file referenced from `AGENTS.md`. Section numbers match the original AGENTS.md so older references still resolve.

## 10. Database Rules

### 10.1 Migration files

Every schema change gets a new numbered migration: `supabase/017_description.sql`.
Never modify existing migration files — only add new ones.
Always include: table create, RLS enable, RLS policies, and indexes.

### 10.2 RLS pattern

```sql
-- ✅ Standard RLS pattern
alter table public.my_table enable row level security;
create policy "Users can read own rows" on public.my_table
  for select using (auth.uid() = user_id);
create policy "Users can insert own rows" on public.my_table
  for insert with check (auth.uid() = user_id);
```

### 10.3 Query hygiene

- Always add `.limit(N)` — never run unbounded queries
- Use `.maybeSingle()` instead of `.single()` when the row might not exist (avoids throwing)
- Index foreign keys and any column used in `.eq()` filters in production tables
- Use `.select('only,the,columns,you,need')` — never `select('*')` in production queries

---

## 11. Content System

Content lives in `content/` as markdown files. The data layer is `lib/posts.ts`.

| Directory | Source type | Reader function |
|-----------|------------|-----------------|
| `content/posts/` | `'blog'` | `getAllPosts()` |
| `content/digest/` | `'digest'` | `getAllDigests()` |
| `content/githot/` | `'githot'` | `getAllGithot()` |
| `content/ai-news/` | `'ai-news'` | `getAllAINews()` |
| `content/visa-news/` | `'visa-news'` | `getAllVisaNews()` |

Frontmatter schema for each source type is defined in `lib/posts.ts`. Match it exactly.
Auto-generated content scripts: `scripts/fetch-ai-news.ts`, `scripts/fetch-visa-news.ts`.

---

