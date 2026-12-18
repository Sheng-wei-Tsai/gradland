# Gradland · 澳洲海岸版

| 畫面 | 預覽 |
|---|---|
| 首頁 | [原版](before1440.png) · [新版](home.png) · [深色](dark.png) |
| 手機 | [原版](before390.png) · [首次開啟](consent.png) · [英文](mobile.png) · [繁中](zh.png) |
| 平板 | [641px 導覽](tablet.png) |
| 求職 | [選擇地點](tools.png) · [手機職缺搜尋](jobs-m.png) |
| 面試 | [工具](interview-prep.png) · [展開職位](practice.png) |
| 進修 | [學習路線](learn.png) |
| 閱讀 | [文章首頁](posts.png) · [手機](posts-m.png) · [放大字體](story.png) |

## 驗證紀錄

2026-12-18，在本機分支 `orca/interface-refresh` 上驗證。基底為 `1d748d2`，改版尚未提交。`npm run check` 結束代碼為 0。下列為輸出摘錄。

```text
found 0 vulnerabilities
✅ Content gate passed — all files in content/<source>/ are valid.
 Test Files  103 passed (103)
      Tests  1353 passed (1353)
✓ Compiled successfully in 1732ms
  Finished TypeScript in 2.6s ...
✓ Generating static pages using 11 workers (1172/1172) in 5.6s
```

Chromium 模擬視窗 320、375、390、640、641、768、900、1024、1440px。在首頁、職缺、文章列表、AI 新聞內文、面試、學習、澳洲職場資訊、登入、求職信、簽證路徑、聯絡、詐騙警示、交流區及 Claude Code 列表共 14 頁檢查，沒有發現整頁橫向溢出。截圖時隱藏 Next.js 開發者徽章。

```text
first visit sign-in and Escape passed
tools menu and Escape passed
QLD selection passed
coffee filter Coffee break · 5 min or less
656 of 875 posts
reader size 17.6px 20.8px
Interview roles and employer links individually clickable, no nested anchors
```

QLD 篩選有帶入，當時回傳 0 筆。精選職缺另外查詢的 public_job_listings 表在目前資料環境找不到。未登入私人帳號，未實測個人儀表板。建置仍有 Edge Runtime 棄用與 Vite 設定提示。此專案沒有獨立 lint 指令。
