# Gradland 求職者聚焦計畫（2026-12-23）

**範圍：** 導覽、首頁、`/jobs`、`/au-insights`（全部頁籤與 `data/`）、`/learn`、`/posts`、`/interview-prep`、`/network`、`/dashboard`。
**判斷標準：** 一項功能或資料要留在主動線，必須（1）幫求職者找到適合的工作，或幫他看懂澳洲 IT 市場；（2）有打得開的來源，且資料在 2024 年以後發布與觀測；（3）不會讓人做出錯誤決定。
**狀態：** 第一波（Wave 1）已在 `Sheng-wei-Tsai/opus-job-seeker-focus` 完成，尚未 commit。沒有刪除任何頁面、內容或資料表，也沒有動 Stripe、migration 或部署設定。

## 結論

1. **最大的問題是市場頁。** 原本 11 個頁籤中，8 個沒有可查來源、內容過時或只是重複。預設打開的第一頁是主觀的公司分級。現在剩 4 個主題：市場現況、工作權與簽證、薪資參考、畢業生計畫。
2. **導覽被 AI／開發新聞稀釋。** 選單從 23 個連結減為 14 個，「澳洲市場」排在閱讀內容之前。
3. **薪資資料還不能當作事實。** 站上引用的來源和數字對不起來，畢業生薪資完全查不到出處。Wave 1 已改成誠實標示，但要用可查來源重建（T2）。

---

## A. 建議排除或隱藏

「已處理」指 Wave 1 已從畫面移除或修正。檔案仍在 repo，可以復原。

### A1. 有害或誤導（已處理）

| 項目 | 檔案 | 為什麼有害 | 處理 |
|---|---|---|---|
| 公司分級（原預設頁籤） | `app/au-insights/CompanyTiers.tsx` | 「God Tier」到「Avoid」是主觀排名，薪酬與文化沒有來源；部分公司看不出在澳洲招畢業生 | 隱藏 |
| 簽證擔保排行 | `Sponsorship.tsx`、`SponsorshipCharts.tsx`、`companies/data.ts` 的 `SPONSORSHIP_RANKINGS` | 「依 482 數量前 20 名」用的是自編指數（95、90、85…）；頁面自己也承認政府沒有公布雇主層級的數字；年度資料混入推估值 | 隱藏 |
| 482 簽證指南 | `VisaGuide.tsx` | 申請費寫 A$3,115，但 2026-07-01 起主申請人是 A$4,015；說等待期間可以用過橋簽證為擔保雇主工作，這點沒有查證，照做可能違反簽證條件 | 隱藏，改為「工作權與簽證」頁籤 |
| 簽證追蹤的步驟說明 | `app/dashboard/visa-tracker/page.tsx` | 同樣的舊費用與過橋簽證說法；另外用自訂週數推算「預計獲批日期」 | 移除金額、處理時間與預計日期，改連 Home Affairs；使用者已存的進度不受影響 |
| 職涯指南 | `CareerGuide.tsx` | 退休金寫 11%（現為 12%）；說多數職缺靠內推，與 JSA 調查不符；說軟體工程需求非常高，與 2026 缺工清單不符 | 隱藏 |
| 畢業生計畫「即時狀態」 | `grad-programs/`、`data/grad-programs.ts` | 日期是估計值；已關閉的計畫會把**過去的月份**顯示成下次開放時間；CBA 標示可擔保簽證，但同一筆資料寫公民或 PR 優先；**13 個連結有 6 個是 404** | 改為簡單清單，標明日期是估計，移除簽證徽章與薪資，更換失效連結 |
| 薪資來源標示 | `salary-checker/`、`JobMarketCharts.tsx` | 標示為「ACS / Think & Grow 2025 年 4 月」，但連結其實是 2025-07-23 的 Hays 薪資指南報導，而且沒有畢業生數字。議價範本還教使用者對雇主說「公開薪資指南顯示…」 | 移除錯誤引用與圖表；結果改稱「粗略參考」；議價範本不再聲稱有公開依據 |
| ACS Digital Pulse 卡片 | `DigitalPulseCard.tsx`、`data/digital-pulse.ts` | 來源網址 404；說科技人力 935,000 且成長 4.2%，但 2026 年版報告是約 967,000，2025 年減少 0.3% | 隱藏，改用 2026 年版數字 |

### A2. 沒有實證或重複（已處理）

| 項目 | 檔案 | 原因 | 處理 |
|---|---|---|---|
| IT 生態 | `ITEcosystem.tsx` | 薪酬沒有來源，內容和公司分級重複；把政府與國防雇主說成對簽證友善，但這類工作多半要求公民身分 | 隱藏 |
| 技能地圖 | `SkillMap.tsx`、`data/skill-requirements.ts` | 選單說「對比真實招聘廣告」，實際是手寫百分比。履歷分析才真的使用職缺資料 | 隱藏 |
| 公司比較 | `CompanyCompare.tsx` | 難度與雷達圖分數是自訂公式 | 隱藏 |
| 簽證新聞頁籤 | `VisaNews.tsx` | 和 `/posts/visa-news` 重複；標示每日更新，但只有 12 篇，最新是 2026-11-30 | 隱藏，保留文章頁 |
| 職缺指數區塊 | `JobMarketCharts.tsx` | 沒有資料的空圖表 | 移除，改用一則有來源的職缺數字 |
| 需求與薪資標籤 | `InterviewPrepClient.tsx`、`InterviewSession.tsx`、`LearnPageClient.tsx` | 「Very High Demand」沒有來源；學習路徑顯示的是「Medium」與「Check current salary sources」佔位字 | 移除 |
| 首頁文章熱力圖、近期文章、資源總數 | `app/page.tsx`、`SocialProof.tsx` | 衡量的是站方產量，不是求職進度 | 移除 |
| 學習頁 6 張大型推廣卡 | `LearnPageClient.tsx` | AI 工具課程比五條職位路徑更顯眼 | 收進「More study tools」 |
| 站長個人履歷 | `/resume` | 對求職者沒有用，卻列在 sitemap | 移出 sitemap，頁面保留 |

### A3. 需要創辦人決定（未處理）

| # | 問題 | 建議 | 不先決定的影響 |
|---|---|---|---|
| D1 | 是否永久刪除 10 個已隱藏的市場元件？ | 刪除。git 仍可找回 | 只是多出沒人用的程式碼 |
| D2 | 是否停掉或減少 AI／開發內容的每日產出？目前 AI 新聞 464 篇、GitHub 120、摘要 116、Claude Code 59；職涯文章 24、簽證新聞 12 | 先看 2026-12-19 才開始記錄的流量，滿 30 天後再決定；期間把產能優先給職涯與簽證 | 文章列表仍以 AI 新聞為主 |
| D3 | `/resume` 是否移到個人網域？ | 移走 | 仍可直接開啟 |
| D4 | 未登入首頁的主按鈕要維持「免費開始」，還是改成「瀏覽職缺」？ | 改成瀏覽職缺，讓人先看到價值 | 影響註冊數，屬商業取捨 |
| D5 | 若找不到可查的畢業生薪資，是否移除薪資比較，只留簽證門檻檢查？ | 是 | 目前以「粗略參考」標示 |
| D6 | 關於頁的電子寵物、沒人引用的 `BlogHub`、`BoulderingSection`、`TomLizardSceneClient`、`PetchoSection`、`PostHeatmap` 是否刪除？ | 刪除沒人引用的元件 | 無使用者影響 |

---

## B. 保留並簡化的核心動線

| 步驟 | 頁面 | 保留的原因 | 下一步簡化 |
|---|---|---|---|
| 1. 進站 | `/` | 第一個示範改為找職缺，下方直接連到市場與工作權 | 主按鈕（D4） |
| 2. 找對的職缺 | `/jobs` | 每日兩次彙整、可依工作權篩選、會檢查失效連結、投遞須本人確認 | 13 個快速搜尋鈕太多（T8） |
| 3. 看懂市場與工作權 | `/au-insights` | 職缺數、QILT 畢業生就業、JSA 招聘管道、2026 缺工清單，都附來源與限制 | 補上職缺數的官方時間序列（T3） |
| 4. 準備 | 履歷分析、求職信、`/interview-prep` | 履歷分析使用真實職缺資料 | 減少 XP 與等級（T9） |
| 5. 追蹤 | `/dashboard`、簽證追蹤 | 區分「點了申請」與「確認投遞」 | 投遞清單應移到最上方（T7） |
| 輔助 | `/network`、`/learn` 五條職位路徑、職涯與簽證文章 | 支援上述步驟 | 文章預設列表改為職涯優先（T10） |

舊網址仍可用：`tiers`、`ecosystem`、`guide`、`skillmap`、`compare` 會開啟市場現況；`sponsorship`、`visa-news` 會開啟工作權與簽證。對照表在 `lib/au-insights-tabs.ts`。

---

## C. 可並行派工的票單

**規則：** 一個檔案只屬於一張票。`app/globals.css`、`lib/nav.ts`、`messages/` 只有 T6 可以改，其他票用現有 class。每張票新增自己的測試檔，不改 `__tests__/lib/job-seeker-focus.test.ts`；T1 例外，因為刪檔後要更新它的清單。OpenAI Codex 本週額度已滿，不派工。

| 票 | 目標 | 負責檔案 | Agent | 前置 |
|---|---|---|---|---|
| **T1** 刪除退場元件 | 移除 A 節已隱藏的元件與沒人引用的元件 | `app/au-insights/{CompanyTiers,ITEcosystem,Sponsorship,SponsorshipCharts,CareerGuide,SkillMap,VisaGuide,CompanyCompare,VisaNews,DigitalPulseCard}.tsx`、`data/digital-pulse.ts`、`components/{BlogHub,BoulderingGame,BoulderingSection,TomLizardScene,TomLizardSceneClient,PostHeatmap}.tsx`、`components/petcho/PetchoSection.tsx`、`__tests__/lib/job-seeker-focus.test.ts` | Claude Code | D1、D6 |
| **T2** 可查的薪資資料 | 每個薪資數字都有出版者、網址、觀測期與樣本；查不到的職位或年資就移除 | `app/au-insights/data/job-market.ts`、`app/au-insights/salary-checker/**`、`__tests__/app/salary-assess.test.ts` | Claude Code | D5 只在查不到時需要 |
| **T3** 職缺數時間序列 | 從 JSA 原始表匯入 2024 年後的 ICT 職缺數，加上到期檢查 | `lib/au-tech-landscape.ts`、`app/au-insights/JobMarketCharts.tsx`、`components/AuTechLandscape.tsx` | Claude Code | 無 |
| **T4** 畢業生計畫查證 | 逐一打開 13 個雇主頁，記錄日期、工作權規定、來源與查證日 | `app/au-insights/data/grad-programs.ts`、`app/au-insights/grad-programs/**` | Claude Code | 無 |
| **T5** 482／485 官方事實 | 人工從 Home Affairs 確認費用、技能評估規則與過橋簽證條件，存成有期限的事實；確認 2026-11-28 起的 A$1,500 境內申請費 | `lib/au-facts.ts`、`lib/visa-tracker.ts`、`app/au-insights/WorkRights.tsx`、`app/dashboard/visa-tracker/page.tsx`、`__tests__/lib/visa-tracker.test.ts` | Claude Code，需真人瀏覽器 | 無 |
| **T6** 導覽與首頁打磨 | 在 375px、641px、桌機檢查淺色、深色與中英文；首頁主按鈕 | `lib/nav.ts`、`messages/*`、`components/{Header,Footer,PublicHero,SocialProof,HomepageHero}.tsx`、`app/globals.css`、`__tests__/lib/nav.test.ts`、`__tests__/components/CoastalInterface.test.tsx` | Antigravity | D4 只影響主按鈕 |
| **T7** 儀表板以投遞為主 | 投遞清單與下一步放最上方；登入後首頁的 AI 路線圖降級 | `app/dashboard/page.tsx`、`components/{PersonalisedHero,GettingStartedChecklist,ReadinessScore}.tsx` | Antigravity | 無 |
| **T8** 職缺頁降噪 | 快速搜尋鈕減到 5 個以內；手機版先看到職缺 | `app/jobs/page.tsx`、`app/jobs/components/**` | Antigravity | 無 |
| **T9** 學習與面試頁降噪 | 換掉寫死的顏色；弱化 XP 與等級；刪除沒用到的需求與薪資欄位 | `app/learn/LearnPageClient.tsx`、`app/interview-prep/InterviewPrepClient.tsx`、`app/interview-prep/[role]/InterviewSession.tsx`、`lib/interview-roles.ts`、`lib/skill-paths.ts` | Antigravity | 無 |
| **T10** 專欄職涯優先 | `/posts` 預設顯示職涯與簽證，AI 新聞改為選看；依 D2 調整每日工作流程 | `app/posts/**`、`components/{PostsTabs,BlogList}.tsx`、`.github/workflows/daily-*.yml`、`idle-posts.yml` | Claude Code | 工作流程部分需 D2 |
| **T11** 公司檔案查證日 | 11 間公司補上每項資料的查證日，移除 `SPONSORSHIP_RANKINGS` | `app/au-insights/companies/**` | Claude Code | T1 完成後才能移除排行 |
| **T12** 對外訊息 | 以「附來源的澳洲 IT 市場現況」為主軸寫登陸文案與社群素材；頁面標題與描述 | `docs/marketing/**`、`app/sitemap.ts`、`app/about/page.tsx` | Antigravity（Marketing） | 無 |

**建議順序：** T2、T5 最先，因為會影響使用者的金錢與簽證。T3、T4、T6、T7、T8 可以同時進行。

---

## 查證紀錄

| 事實 | 來源 | 查證方式 |
|---|---|---|
| 2026 年 10 月線上科技職缺 5,743 則，創新低 | [ACS Information Age，2026-11-19](https://ia.acs.org.au/article/2026/australian-tech-job-ads-hit-new-historic-low.html)，引用 JSA | 已讀文章；JSA 原始頁拒絕自動存取（403） |
| 科技人力約 967,000，2025 年減少 0.3% | [ACS Information Age，2026-08-11](https://ia.acs.org.au/article/2026/australia-s-tech-workforce-shrinks-for-first-time.html) | 已讀文章 |
| 482 主申請人費用由 A$3,210 調為 A$4,015（2026-07-01） | [Fragomen](https://www.fragomen.com/insights/australia-fees-increase-for-certain-visa-types-and-citizenship-applications-effective-july-1-2026.html)、[Hannan Tew](https://www.hannantew.com.au/immigration/increased-visa-application-charges-from-1-july-2026/) | 已讀兩頁；Home Affairs 拒絕自動存取，所以站上不寫金額 |
| 原薪資引用其實是 Hays 指南 | [ACS Information Age，2025-07-23](https://ia.acs.org.au/article/2025/tech-salaries-grew-10--last-year.html) | 已讀文章 |
| QILT、JSA 招聘管道、2026 缺工清單 | repo 既有資料，見 `2026-12-21-job-outcomes.md` | 本次沒有重新下載原始檔 |

**限制**

- 沒有查正式環境的使用數據。流量從 2026-12-19 才開始記錄，因此「低價值」是依內容與動線判斷，不是依使用量。
- 482 是否一律需要技能評估沒有查到官方答案，站上改為請使用者確認。
- Canva、IBM、ANZ、CBA、Accenture 的新連結通往雇主的職涯或新鮮人頁面，不一定是畢業生計畫專頁。TCS 與 NAB 拒絕自動檢查，連結狀態未知。
