# Gradland · 求職功能驗收

2026-12-22 · Trust & Reliability Hardening · 基準 daa7dc9，工作區變更未提交。Grok Build 分組實作，Codex 複核與修正。對照[原始審查](../../audits/2026-12-21-job-outcomes.md)。

## 測試界線

在本機用測試金鑰、合成帳號、虛構職缺與模擬 Supabase HTTP 服務跑正式模式的 Next.js。獨立 PostgreSQL 17 測試使用實際 SQL。兩者沒有接到正式站，也未實際寄信、向雇主投遞、呼叫付費模型或驗證真人錄取成效。建置仍提示 Edge Runtime 已棄用。

```text
npm run check
found 0 vulnerabilities
✅ Content gate passed — all files in content/<source>/ are valid.
 Test Files  122 passed (122)
      Tests  1492 passed (1492)
✓ Generating static pages using 11 workers (1192/1192) in 6.6s

bash scripts/test-job-outcomes.sh
supabase/043_job_outcomes.sql applied
supabase/044_network_career_help.sql applied
supabase/043_job_outcomes.sql applied
supabase/044_network_career_help.sql applied
PASS legacy private records
 PASS optional public fields, private identity, withdrawal, event isolation
 PASS preserved legacy duplicates, unique confirmations and atomic stage events
```

## Chromium

375、641、1366px 各檢查 5 頁。15 次 HTTP 200，文件寬度溢位皆為 0。以下路徑相對本目錄。

- [職缺](jobs-375.png) → [帶職缺問問題](network-job-demo-1-375.png) → [送出確認](confirm.png) → [私人追蹤](tracked.png)。開啟及取消 0 筆寫入，明確確認後 1 次 POST 回傳 201。依序改成面試、錄取、接受、到職，保留先前日期，另記內推結果。
- [社群首頁](network-1366.png) · [分享表單](story-form.png) · [行動指南](interview-prep-networking-641.png)。未勾選同意會被阻擋，合成故事發布、修改及移除均通過。分享內容是作者自述，請勿填可識別資訊。
- [375px 登入面板](sign-in-375.png)、[641px 登入頁](sign-in-641.png) 均在尚未處理 cookie 選擇前開啟。

## 發布前

043、044 需另行核准並確認正式環境結構，完成後才啟用寫入。新程式不讀寫共用求職信快取。既有快取內容與過往影響仍需由授權人員隔離查核。已儲存的搜尋不承諾每週寄送。市場卡列明資料觀測期，不提供即時就業保證。
