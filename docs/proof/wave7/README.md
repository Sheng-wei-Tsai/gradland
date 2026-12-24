# Gradland Wave 7 交接 · 2026-12-24

- **Current Phase**: Trust & Reliability Hardening
- `Sheng-wei-Tsai/codex-wave7-market-prep` 基於 `80728d8`。此文件記錄審查當下的本機驗證結果。禁改檔案無差異。

## 四張票

- **T3**　[JSA 官方試算表](https://www.jobsandskills.gov.au/sites/default/files/2026-12/internet_vacancies_anzsco2_occupations_states_and_territories_-_november_2026.xlsx) 於 2026-12-16 發布。取 Seasonally Adjusted 第 13 列，全澳 ICT Professionals（ANZSCO 26），2024-01 至 2026-11 共 35 筆，逐欄比對相符。涵蓋所有年資的線上廣告，無法推算畢業生職缺。10 月修訂後約 5,778，ACS 當時報導的 5,743 只留作歷史說明。依[公布日程](https://www.jobsandskills.gov.au/data/internet-vacancy-index)，2027-01-27 前複查，翌日雪梨時間起過期測試會失敗。
- **T4**　逐一 GET 13 間雇主頁，11 個 200、2 個 403。[NAB 舊頁](https://www.nab.com.au/about-us/careers/students-graduates) 404，已改成[官方新頁](https://www.nab.com.au/about-us/careers/early-careers/graduate-careers)。NAB 頁首與時程表不一致，採表列月份，不報即時狀態。區分公告、慣例估計及未公布，7 家未列明工作權。只有 [Deloitte](https://www.deloitte.com/au/en/careers/students/how-we-hire.html) 列出特定職缺的 485／189 條件。雇主目錄及意願登記均不代表正在招募。
- **T11**　11 份公司檔案附官方來源及查證日。移除自編排行、主觀分數、薪資與擔保推論，改列具體練習。公司研究頁、列印版和 API 同步移除舊欄位，快取依查證日分開。SafetyCulture 職涯頁導向 [Mitti](https://mitti.com/careers)。
- **T9**　五條技能路徑與角色練習優先，改用海岸色彩變數，雇主連結獨立。保留進度儲存，移除畫面 XP、虛構教練資歷、未查證的公司面試流程、需求與薪資佔位。平均分只計有評分的回答。既有測試同步改驗 CBA 兩輪月份、Westpac 紐西蘭公民資格及角色不含需求欄位。

## 來源限制

[逐筆 HTTP 紀錄](source-checks.tsv) 包含舊網址與轉址。以下頁面可讀官方索引內容，但直接請求回傳 403，不能保證使用者能開啟。

- [Canva Launchpad](https://www.lifeatcanva.com/en/early-careers/) 與 [TCS Australia](https://www.tcs.com/careers/australia) 以 Chromium 重試仍受阻。已標示，下一步人工確認。TCS 未確認澳洲畢業生梯次。
- ACS [職缺報導](https://ia.acs.org.au/article/2026/australian-tech-job-ads-hit-new-historic-low.html)與[科技人力報導](https://ia.acs.org.au/article/2026/australia-s-tech-workforce-shrinks-for-first-time.html) 也阻擋直接請求。月資料直接取自 JSA。
- 部分常設職涯頁未標明首發日，僅記錄當日可見條件及查證日。連結測試離線檢查官方網域、已知失效路徑及受阻狀態，無法偵測日後的 HTTP 變化。

## 驗證

使用 Node 22.24.0 與 CI 假環境變數。未連正式資料庫或呼叫付費模型。Vite 設定格式及 Next.js Edge Runtime 棄用警告仍在。

```text
VITEST_MAX_WORKERS=4 npm run check  exit 0
found 0 vulnerabilities
✅ Content gate passed — all files in content/<source>/ are valid.
Test Files  155 passed (155)
Tests  1972 passed (1972)
✓ Generating static pages using 11 workers (1219/1219) in 17.4s
npx tsc --noEmit  exit 0
git diff --check  exit 0
```

[Chromium 實測](chromium.txt) 覆蓋四頁 × 375、641、1280px × 明暗兩種主題。預設與展開狀態均無橫向溢出、巢狀連結或頁面例外。另確認 11 份公司頁、13 筆頁籤及同意 Cookie 前的手機登入面板。兩次本機伺服器只停止各自 PID 36437、50238。

[市場圖](chart-375-light.png) · [計畫](grad-programs-641-light.png) · [公司](company-375-dark.png) · [學習](learn-375-dark.png) · [面試](interview-prep-1280-light.png) · [登入](signin-375-light.png)
