# Gradland 功能專業度與可信度審查（2026-12-08）

> 範圍：履歷分析、簽證路徑、薪資檢查、職缺（簽證擔保標籤）、面試練習、GitHub Hot、GitHub 學習路徑、簽證新聞、市場數據。
> 方法：逐行讀程式碼與資料表，實際執行偵測函式，再拿官方／業界來源比對數字是否還有效。
> 結論先講：**測試會過，但好幾個核心功能給的答案是錯的，而且正好錯在國際生最痛的地方（能不能被擔保、積分夠不夠、薪水過不過門檻）。** 這比沒有功能更傷信任。

---

## P0 — 會直接誤導用戶、必須先修

### 1. 「Sponsors visa」標籤把「不擔保」的職缺標成「會擔保」
`lib/sponsor-detect.ts` 我直接用 7 種常見寫法測過，**全部回傳 `true`**：

| 職缺原文 | 系統判斷 |
|---|---|
| Visa sponsorship is not available for this role. | ✅ 會擔保 |
| We are unable to offer visa sponsorship. | ✅ 會擔保 |
| Applicants must have full working rights in Australia. Visa sponsorship not offered. | ✅ 會擔保 |
| Candidates requiring visa sponsorship need not apply | ✅ 會擔保 |
| Do you require visa sponsorship? | ✅ 會擔保 |
| …Must be an Australian citizen to obtain NV1 clearance. | ✅ 會擔保 |

原因：否定規則只認得 `unable to sponsor`、`no sponsorship` 這類固定字序，`unable to offer visa sponsorship`、`sponsorship is not available` 全部漏掉，而肯定規則 `visa sponsorship` 一定會命中。
另外 `data/au-sponsors.json` 註解寫「Home Affairs 名單，約 3,500 筆」，**實際只有 30 家手動挑的公司**（Atlassian、Canva…），而且像 `telstra corporation`、`xero australia` 這類名稱，很可能比對不到職缺上寫的「Telstra」「Xero」。
**痛點**：485 的畢業生最在乎的就是「這份工作會不會擔保」。勾了篩選卻出現寫明「不擔保」的職缺，用戶馬上就不會再信這個網站。
**修法**：否定規則改成「同一句裡同時出現 sponsor 和 not / unable / no / without / need not」；把「需要公民身分 / 安全審查（Baseline、NV1、NV2）」也列為否定；標籤文字從「Sponsors visa」改成「曾擔保過 482 的雇主」或「職缺提到擔保」，把資料的確定程度說清楚；先為上表每一句寫成測試案例。

### 2. 簽證積分計算器算錯（`lib/visa-pathway.ts`）
| 問題 | 位置 | 實際規則 |
|---|---|---|
| 薪水高於 CSIT 就**加 5 分 / 10 分** | L147–180 | 積分表**根本沒有薪水這一項**，這是自己編出來的 |
| 漏掉國際生最常拿到的加分項 | `calculatePoints` | 澳洲學歷要求 +5、Professional Year +5、NAATI +5、偏遠地區就讀 +5、單身或伴侶為 PR／公民 **+10**、STEM 研究型碩博 +10 |
| 海外工作經驗也用澳洲的計分級距 | L127 | 海外：3 年 5 分、5 年 10 分、8 年 15 分；澳洲：1 年 5 分起 |
| 45 歲以上算 0 分，但仍可能被判「eligible」 | L119 | 189/190/491/186 都**必須未滿 45 歲**才能申請 |
| 189 / 190 / 491 用 CSOL 判斷職業 | L213 起 | CSOL 只管 482 / 186；189 用 **MLTSSL**，190 / 491 用 MLTSSL + STSOL + ROL 加上各州自己的名單 |
| 189「70 分就 eligible，現在就遞 EOI」 | L73 | 65 分只是最低門檻。Software Engineer (261313) 近幾輪實際獲邀分數多在 **90–100**（業者整理的 SkillSelect 資料） |
| 186 沒檢查年齡與英文能力 | L342 | 必須未滿 45 歲，英文至少達到 Competent |
| 各州提名名單寫死、而且全部開放 | L100 | 各州每年 7–9 月更新，很多州對 ICT 職業的提名非常有限 |

**痛點**：一個 30 歲、英文 Proficient、碩士、1 年經驗、年薪 8 萬的人，會被多加 5 分，同時漏算 10–20 分合法加分。工具顯示「差一點」或「可以申請」，而 261313 實際獲邀線在 90 分以上。這是在付費的 Pro 功能裡給錯誤的移民建議。

### 3. 薪資門檻過期（`lib/visa-rules.ts`）
- `CSIT_2025 = 76_515`：這是 2025–26 年度的數字，**2026 年 7 月 1 日已經調高**。我查到兩個說法：79,423（AHL Legal 引用法規 F2026L00874 的說明文件）和 79,499（幾家移民代理部落格）。要到 Home Affairs 官方頁面確認，但 76,515 一定是錯的。
- `SSIT_2025 = 135_000`：2024 年 12 月剛推出時的數字。2025–26 已經是 **141,210**，2026–27 約 **146,576**（同樣要確認）。
- 生效日寫「7 July 2025」，實際是 **1 July**。
- 482 實際要求是「CSIT 與該職位市場薪資（AMSR）兩者取高」，系統只比 CSIT。
- 同樣的過期數字也出現在 `VisaGuide.tsx:63`、`visa-tracker/page.tsx:42`、薪資檢查頁和定價頁。
**痛點**：拿到 77,000–79,000 offer 的人，網站會說「Safe — Sponsorship-eligible」，但**現在雇主已經不能用這個薪水擔保**。照這個建議接 offer 的人會直接受害。

### 4. 「軟體工程師短缺」講反了
- `job-market.ts:162` 寫 Software Developer 是「連續第 4 年短缺、需求 95/100」；履歷分析的 prompt 也告訴 AI Software Engineer 是短缺職業（`resume-analyser.ts:53`，JSA 2024）。
- 實際上 **JSA 2025 OSL（2025 年 10 月）** 已判定 Software Engineer、Developer Programmer、Analyst Programmer、Web Developer 在**全國各州都不短缺**；**2026 OSL（2026 年 10 月）** 也已經發布。
- ANZSCO 代碼也錯了：`2633` 是電信工程師，不是 ICT Systems Analyst（應為 261112）；`2634` 這個代碼不存在。
**痛點**：讓畢業生以為自己的職業很搶手，就會低估找工作和擔保的難度。

### 5. 導覽列「檢查我的履歷」連到的是 Henry 本人的履歷
- `lib/nav.ts:38` → `/resume` 頁面是 `lib/resume-data.ts`，也就是**站長的個人履歷，上面公開了電話和 email**。
- 頁面上的「Match This Job」寫「AI scores **your** resume」，但 `app/api/resume-match/route.ts` 拿去比對的是**寫死的 Henry 履歷**，而且要訂閱、會扣用戶的額度。
- 真正的履歷分析工具在 `/dashboard/resume-analyser`，從導覽列進不去。
**痛點**：付費用戶上傳 JD，拿到的是「站長適不適合這份工作」的分析。

---

## P1 — 專業度與「為什麼要信我們」

### 6. 履歷分析是怎麼分析的？（回答你的問題）
**實際流程**：一次 LLM 呼叫（Claude Haiku），把 PDF 和一段 system prompt 一起丟進去，模型自己打 0–100 分、自己列問題。沒有規則引擎、沒有評分標準、也沒有對照真實招募結果。

做得好的地方：
- 有 eval（`evals/resume-analyser`，12 份合成履歷各跑 3 次），同一份履歷的分數差距平均 1.8 分，算穩定。
- 會驗證輸出格式，也測過 prompt injection。

讓人無法信任的地方：
| 問題 | 說明 |
|---|---|
| 人設是假的 | prompt 寫「在 Atlassian、Canva 有 15 年以上招募經驗的資深招募官」，但背後沒有任何真人的判斷 |
| 分數沒有依據 | 「72 分」是模型自己感覺的，沒有評分標準，也沒有用真實面試結果校正 |
| 未經證實的行銷用語 | `layout.tsx:5`「beat 90% of applicants」沒有任何數據支持（在澳洲消費者法下可能構成誤導性陳述） |
| 「ATS Readiness」是前端自己算的 | `100 - critical 數量 × 20`，跟 ATS 解析一點關係都沒有 |
| 引用的資料不對 | 「6 秒」來自美國 Ladders 的研究；JSA 2024 已經過期；「Super 和薪水分開」跟履歷無關 |
| 失敗率 17% | baseline 每 6 次就有 1 次回傳格式錯誤，用戶看到「Analysis failed」（可改用 structured outputs） |
| 沒有目標職缺 | 只對「澳洲 IT 市場」泛泛評分；真正有用的是對照特定 JD |
| 掃描版 PDF | 圖片型履歷沒有任何偵測或提示 |

**怎樣才值得信任**（建議做法）：
1. **確定性檢查和 AI 意見分開**：頁數、照片、出生日期、地址、GitHub／作品集連結、美式拼字、日期格式、量化數字比例，這些用程式檢查，結果 100% 可重現，標成「✔ 已檢查」。
2. **每一條意見都附上履歷原文**（引用原句），讓用戶能自己驗證。
3. **公開評分標準**（例如格式 30%、內容 40%、市場契合 30%，各自的扣分規則），放一頁「我們怎麼評分」。
4. **找 3–5 位真實的澳洲 IT 招募官盲評 30 份履歷**，公布 AI 和人工評分的相關係數。這是能讓人信的「證據」，比「15 年經驗」的人設有力得多。
5. 拿掉「beat 90%」和假人設。

### 7. GitHub Hot：為什麼推薦這些 repo？（回答你的問題）
**實際邏輯**（`scripts/run-githot.ts`）：GitHub Search 取「**過去 7 天內建立**、依**總星數**排序」的前 12 個 repo，然後交給 LLM 撰寫內容。
- 這**不是 trending**，而是「新建且星數最多」，標題寫「13,708 stars this week」其實是總星數。新建一週就破萬星的 repo，很多是靠病毒式傳播甚至刷星。
- **沒有針對受眾篩選**：今天第 2 名是 Xbox 遊戲模擬器（LarpCity），跟「國際 IT 畢業生找工作」完全無關，還有版權風險。
- 「Why it's trending」是 LLM **用猜的**（例如「某款熱門 Xbox 獨佔遊戲疑似可以執行了」），卻寫得像事實。
- 「How to use it」的安裝步驟只根據 README 前 2,000 字推測，**沒有驗證過**，可能是編的指令。
- 「**How I could use this**」是寫給 Henry 自己的腦力激盪（prompt 第 90 行），內容是「把它接進你的 Gradland pipeline」，卻**公開發給所有讀者看**。
- 每天一篇、7 天視窗互相重疊，111 篇內容高度重複，有 SEO 低品質內容的風險。

**建議**：改成「本週對求職有用的 3–5 個 repo」，由人挑選，或至少用規則篩選（license、語言是否在 AU 職缺常見技術棧裡、是否有 CI 和文件、星數成長是否自然）；每個 repo 寫清楚「**對你的履歷或面試有什麼幫助**」；刪掉 Henry 專用的段落；把「why trending」限制為可驗證的事實。

### 8. GitHub 學習路徑（`lib/github-skills.ts`）
用的是 GitHub 官方的 **GitHub Skills** 課程，這個選擇是對的、有權威性。但：
- `your-first-extension-for-github-copilot`（L443）：GitHub App 型的 Copilot Extensions **已在 2025-11-10 停用**，官方改推 MCP。這堂課已經過時。
- 沒有自動檢查連結。課程 repo 被封存或改名也不會有人發現。建議加一個每週的 link-check workflow。

### 9. 面試練習
- 寫「10 real AU tech questions」，但題目是 LLM 生成的（`api/interview/questions`），不是真實題庫。
- 各公司的面試流程（例如 Atlassian 4 輪、3–5 週）沒有附來源或日期。
- 評分只有一段 prompt、沒有評分標準；程式題**沒有實際執行程式碼**，對錯靠模型猜。
- Super 寫 **11.5%**，但 **2025-07-01 起是 12%**。出現在 `universal-questions.ts`、`InterviewSession.tsx`、`networking/page.tsx`、薪資頁、au-insights 頁。

### 10. 簽證新聞
- Home Affairs 官方 RSS 已經失效（2026-05 被移除），現在只剩 ABC、SBS 等一般新聞的關鍵字過濾。
- **今天的「visa news」是一篇安樂死（VAD）居留規定的新聞**，標記給 PR 申請人看。關鍵字過濾太寬，看起來很不專業。
- 建議：改用 Home Affairs「What's new」頁面、legislation.gov.au 新法規、JSA 等官方來源，並加 LLM 相關性評分和人工審核。

### 11. 市場數據
- IVI 職缺指數 2024 Q1 之後全部是 `est: true`（推估值），而且只到 2025 Q1，已經舊了將近兩年。
- `GRAD_BY_UNI`（各大學就業率和起薪）沒有來源，數字整齊、單調遞減，看起來像編的。QILT 並沒有用這種格式公布 IT 科系各校的數據。**沒有來源的數字應該拿掉**。
- 公司等級薪資倍數（FAANG ×1.20、IT services ×0.72）沒有來源。
- 薪資檢查的協商範本叫用戶引用「ACS data shows…」，但用戶並沒有那份資料。

### 12. 法規與隱私風險（建議找律師確認，以下不是法律意見）
- `visa-pathway/page.tsx:41`「A migration agent charges $300+ to do this. Built into Pro.」：把付費工具行銷成移民代理的替代品。澳洲對有償提供 immigration assistance 有登記要求（Migration Act）。頁面上雖然有免責聲明，但行銷文案跟免責聲明互相矛盾。
- 隱私頁寫 OpenAI 只用在「cover letter、quiz」，但實際上**面試對話、面試評分、mentor、resume-match、gap-analysis 都送到 OpenAI**；`learn/analyse` 用了 **Google Gemini**，隱私頁沒有列出。用戶上傳的履歷和面試回答會跨境傳輸，必須如實揭露。

### 13. 技術一致性
- 用了三家 AI 供應商（Anthropic、OpenAI、Google），其中 Haiku 4.5 和 Haiku 5.5 混用。`resume-match` 直接把 GPT 的輸出回傳給前端，沒有驗證格式。

---

## 根本原因
1. **事實寫死在程式碼裡，沒有「最後驗證日期」和負責人**：每年 7/1 移民數字、10 月 OSL、Super 比例都會變，但沒有任何機制提醒。
2. **把 LLM 的猜測當成事實呈現**：分數、「why trending」、「real questions」都缺少依據、來源，也沒有說明不確定程度。
3. **測試只驗證程式行為，不驗證答案對不對**：例如 sponsor 偵測從來沒拿真實職缺的寫法測過。

## 建議修復順序
| 順序 | 項目 | 工作量 |
|---|---|---|
| 1 | Sponsor 偵測的否定規則和標籤文字，加上真實寫法的測試 | 小 |
| 2 | 更新 CSIT / SSIT / Super 12%，並集中成一個 `lib/au-facts.ts`（每個數字附 `source`、`verifiedAt`、`validUntil`） | 小 |
| 3 | 加一個 CI 測試：`validUntil` 過期就讓 build 失敗 | 小 |
| 4 | 導覽「檢查我的履歷」改連 `/dashboard/resume-analyser`；`/resume` 的 Match 改用用戶自己的履歷，或直接移除 | 小 |
| 5 | 重寫積分計算器（完整積分表、正確職業清單、年齡上限、改成顯示「近期獲邀分數區間」而不是寫死 70） | 中 |
| 6 | 更新 OSL 2025 / 2026 資料，修正 ANZSCO 代碼，移除沒有來源的表格 | 中 |
| 7 | 履歷分析：確定性檢查 + 引用原文 + 公開評分標準 + structured outputs + 拿掉誇大文案 | 中 |
| 8 | GitHub Hot 改版（受眾篩選、刪掉 Henry 專用段落、事實限定） | 中 |
| 9 | 隱私頁如實列出 AI 供應商；移民相關文案請律師看過 | 小 |
| 10 | 找真人招募官做盲評，在網站公布結果（這是信任感最強的證據） | 大 |

## 來源
- CSIT / SSIT 2026–27：[AHL Legal](https://ahllegal.com/en/australia-482-sid-salary-threshold-2026-27/)、[Immicon](https://www.immicon.com.au/2026/03/09/annual-indexation-of-the-csit-and-ssit-impacting-the-482-and-186-nomination-and-visa-applications-lodged-post-1-july-2026/)、[Baker McKenzie](https://www.bakermckenzie.com/en/insight/publications/2026/03/australia-skilled-visa-income-threshold-indexation-2026-27)
- SSIT 2025–26 = 141,210：[BAL](https://www.bal.com/immigration-news/australia-skilled-visa-income-thresholds-increase-july-1-2025/)、[Newland Chase](https://newlandchase.com/australia-skilled-visa-income-thresholds-increase/)
- 189 用 MLTSSL：[Home Affairs skill occupation list](https://immi.homeaffairs.gov.au/Visas/working-in-australia/skill-occupation-list)、[Migratio](https://migratio.com.au/blog/australian-skilled-occupation-list)
- 積分測試現況（65 分門檻未變、改革尚未生效）：[Provisa](https://www.provisa.com.au/blog/australia-skilled-migration-189-190-491-update-2026)、[Visa Advisor](https://www.visaadvisor.com.au/news-blog/blog/australia-points-test-reform-what-is-changing)
- 261313 獲邀分數：[Sleek Migration](https://sleekmigration.com/189-invitation-rounds/)、[VJ Consulting](https://vjconsulting.com.au/en/software-engineer-189-190-invitation-scores-australia/)
- OSL 2025 / 2026：[JSA 2025 OSL](https://www.jobsandskills.gov.au/news/shortages-ease-gaps-persist-2025-occupation-shortage-list)、[ACS IA 2025](https://ia.acs.org.au/article/2025/there-s-no-shortage-of-software-engineers-in-australia-anymore.html)、[ACS IA 2026](https://ia.acs.org.au/article/2026/only-six-tech-jobs-now-face-worker-shortages-in-australia.html)、[JSA 2026 OSL report](https://www.jobsandskills.gov.au/sites/default/files/2026-10/2026_osl_key_findings_report.pdf)
- 英文考試 2025-08 改制：[Home Affairs competent English](https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/english-language/competent-english)、[IDP](https://www.idp.com/australia/study-to-migrate/new-english-requirements-for-australian-visas-2025)
- Copilot Extensions 停用：[GitHub changelog](https://github.blog/changelog/2025-09-24-deprecate-github-copilot-extensions-github-apps/)

> 注意：CSIT 2026–27 有 79,423 與 79,499 兩種說法，261313 獲邀分數來自移民業者整理而非官方，上線前請以 Home Affairs / SkillSelect 官方頁面為準。
