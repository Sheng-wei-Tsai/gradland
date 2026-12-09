# 修復驗證紀錄（2026-12-09 起）

每一項修復除了自動測試，都要在**實際執行的網站**上操作一次，記錄輸入、輸出，以及和官方資料逐項對照的結果。只有「真的解決問題」才算完成。

## 驗證方式

- 本機啟動 `next dev`，前端、API route、規則引擎都是正式程式碼，沒有改動。
- Supabase 用一個本機假伺服器代替（只回應登入、`profiles`、`api_usage`），讓 Pro 頁面和需要登入的 API 可以真的跑。這個假伺服器只存在測試環境，不在 repo 裡。
- 用 Playwright 開真的 Chromium：在登入頁輸入帳密 → 關掉新用戶引導視窗 → 填表 → 按按鈕 → 讀 API 回應和畫面。
- 瀏覽器 console 錯誤一併記錄。

---

## 修復 5：簽證積分計算器

**官方資料來源**（Home Affairs，2026-12-09 查核）：
- [積分表](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189/points-table)
- [職業清單](https://immi.homeaffairs.gov.au/visas/working-in-australia/skill-occupation-list)
- [邀請輪次與州提名數量](https://immi.homeaffairs.gov.au/visas/working-in-australia/skillselect/rounds/invitation-rounds)

### 四個真實情境（2026-12-09 在本機網站上實際操作）

| 情境 | 輸入 | 網站算出的積分 | 手算（依官方積分表） |
|---|---|---|---|
| A | 26 歲、485、Software Engineer 261313、澳洲工作 2 年、Proficient、碩士（在澳讀 2 年）、單身、NSW、A$85k | 75 | 年齡 30 + 英文 10 + 學歷 15 + 澳洲工作 1–2 年 5 + 單身 10 + 澳洲學習 5 = **75** ✅ |
| B | 24 歲、485、Web Developer 261212、澳洲工作 1 年、Superior、學士、PY + 澳洲學習、單身、VIC、A$70k | 85 | 25 + 20 + 15 + 5 + 10 + 5 + 5 = **85** ✅ |
| C | 36 歲、482 已 2 年、Developer Programmer 261312、經驗 6 年（澳洲 2 年）、Competent、學士、已婚（伴侶不加分）、QLD、A$95k | 50 | 25 + 0 + 15 + 澳洲 5 + 海外 4 年 5 + 伴侶 0 = **50** ✅ |
| D | 46 歲、海外、Cyber Security Engineer 261315、海外 10 年、Proficient、學士、單身、WA、A$150k | 不適用（滿 45 歲） | 189 / 190 / 491 都必須未滿 45 歲 ✅ |

### 各簽證判斷結果與核對

**A（Software Engineer，75 分）**
- 189：可遞 EOI 但機會低。2026-10-15 那一輪 261313 沒有獲邀（該輪 ICT 只邀請了 262112、261211、263311、263312）✅
- 190：要有州提名才行。NSW 在 2026-07-01 至 09-30 共提名了 11 個 190 EOI（不分職業）✅
- 491：可遞 EOI 但機會低。NSW 同期 491 提名數是 0 ✅
- 482 Core Skills：符合（CSOL 職業、A$85k ≥ CSIT A$79,423、經驗至少 1 年）✅
- 186：差一點（TRT 要持 482 滿 2 年，Direct Entry 要 3 年經驗）✅

**B（Web Developer，85 分）**
- 189：不符合，261212 屬於 STSOL，不在 MLTSSL ✅
- 190 / 491：可遞 EOI 但機會低。VIC 同期 190、491 提名數都是 0 ✅
- 482 / 186：不符合，A$70k 低於 CSIT ✅
- 結論：分數再高也沒用，現實的路是先把薪水談到 CSIT 以上再找雇主擔保。

**C（482 已滿 2 年）**
- 186 TRT：符合，網站列為首選 ✅（PR 優先於暫時簽證）

**D（46 歲）**
- 189 / 190 / 491 / 186：不符合，年齡已滿 45 ✅
- 482 Specialist Skills：符合（482 沒有年齡上限；A$150k ≥ SSIT A$146,576；這個管道不要求職業在 CSOL 上）✅

### 實際操作時發現、單元測試沒抓到的問題（已修）

1. 摘要把州名寫成「vIC issued…」（程式把第一個字母改成小寫）。
2. 情境 C 符合 186 TRT（永久居留），首選卻顯示暫時簽證 482。現在同等級時優先推薦 PR 簽證。
3. QLD 三個月只提名不到 5 個 491 EOI，卻仍顯示「有州提名就符合」。現在少於 5 個也標為「可遞 EOI 但機會低」。
4. 積分明細顯示程式代碼（例如 `bachelor-or-master`），改成英文說明。

修正後重跑四個情境，結果都正確，瀏覽器 console 沒有錯誤。
