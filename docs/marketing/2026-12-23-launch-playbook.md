# Gradland 上線宣傳手冊 / Launch playbook（2026-12-23）

**對象：** 在澳洲找 IT 工作的國際學生，以及 485、482、PR 申請人。
**一句話：** 附來源的澳洲 IT 市場現況，加上可依工作權篩選的職缺。
**One line:** Australian IT market figures with their sources, and jobs you can filter by work rights.

所有貼文都由 Henry 本人審過再發。這份文件沒有發佈任何內容。

---

## 1. 發文前必做

1. **更新數字。** 第 2 節的 Gradland 數字每天會變。發文當天用下面的指令重查，並寫上日期。
2. **讀版規。** 我無法自動讀取 Reddit 版規（回應 403）。發文前請打開各版的規則頁，確認能否貼自己的網站。不確定就先問版主。
3. **公開身分。** 每篇都要說「這是我做的」。不用小號，不請朋友假裝推薦，不要求按讚。
4. **先回答問題，再放連結。** 拿掉連結後，貼文仍要對讀者有用。

---

## 2. 可以引用的數字

### 市場數字（附來源，已於 2026-12-23 讀過或已在站上查證）

| 數字 | 來源 | 引用時必須一起寫 |
|---|---|---|
| 2026 年 10 月線上 ICT 職缺 5,743 則，創新低 | [ACS Information Age，2026-11-19](https://ia.acs.org.au/article/2026/australian-tech-job-ads-hit-new-historic-low.html)，引用 JSA | 只計 SEEK、CareerOne、Workforce Australia；包含所有年資 |
| 2025 年科技從業人數約 967,000，減少 0.3% | [ACS Information Age，2026-08-11](https://ia.acs.org.au/article/2026/australia-s-tech-workforce-shrinks-for-first-time.html) | 這是就業人數，不是職缺數 |
| 國際生資訊科系畢業後全職就業率：大學部 42.2%、授課型碩士 44.4%；本地生為 65.3%、81.5% | [QILT 2025 國際生報告](https://qilt.edu.au/docs/default-source/default-document-library/2025-gos-international-report.pdf) | 畢業約 4 至 6 個月；包含非 IT 工作；不能說差距是簽證造成的 |
| 482 核心技能最低薪資 A$79,423（2026-07-01 至 2027-06-30） | [Home Affairs](https://immi.homeaffairs.gov.au/visas/employing-and-sponsoring-someone/sponsoring-workers/nominating-a-position/salary-requirements)，站上記錄的查證日為 2026-12-08，發文前請再打開原頁確認 | 市場薪資較高時，雇主要付市場薪資 |

### Gradland 自己的數字（2026-12-23 約 21:35 布里斯本時間，取自公開的 `/api/jobs`）

| 項目 | 數量 | 重查方式 |
|---|---:|---|
| 目前收錄的職缺 | 626 | `/api/jobs` 的 `total` |
| 實習、畢業生與初階 | 29 | `?level=entry` |
| 廣告沒寫工作權 | 581（93%） | `?rights=unspecified` |
| 寫明限公民／PR 或需安全審查 | 45（7%） | 全部減去其他類別 |
| 寫明提供擔保 | **0** | `?rights=sponsor` |

```bash
for q in "" "level=entry" "rights=unspecified" "rights=visa" "rights=sponsor"; do
  echo "$q: $(curl -s "https://gradland.au/api/jobs?$q" | python3 -c 'import json,sys; print(json.load(sys.stdin)["total"])')"
done
```

**限制，引用時要一起說：**
- 這是 Gradland 收錄的職缺，不是全澳洲的職缺。
- 多數廣告來自彙整平台，我們只拿到前 500 字。後面才寫到擔保的廣告，會被算成「沒寫」。所以「0 則寫明擔保」**不能**說成「沒有雇主願意擔保」。

### 不能說的話

| 不要寫 | 原因 |
|---|---|
| 「幫你找到工作」「提高錄取率」 | 沒有成效資料 |
| 「上千個職缺」 | 目前是 626 則 |
| 「找到願意擔保的雇主」 | 目前這個篩選是 0 則 |
| 使用者人數、好評、推薦語 | 沒有經過同意且可查證的資料 |
| 「你符合資格」或任何個案簽證建議 | 只有註冊移民代理或律師可以提供 |

---

## 3. 連結

每個平台用自己的連結，後台才分得出來源。結果在 `/admin` 的 **Results by channel**，可切換 7、30、90 天。部署後開始記錄造訪；註冊、收藏和投遞的來源，要等 `supabase/045_campaign_attribution.sql` 套用後才開始記錄，之前的補不回來。**請在第一次發文前套用。**

| 平台 | 加在網址後面 |
|---|---|
| r/cscareerquestionsOCE | `?utm_source=reddit&utm_campaign=oce-jan` |
| r/AusVisa | `?utm_source=reddit&utm_campaign=ausvisa-jan` |
| LinkedIn 英文 | `?utm_source=linkedin&utm_campaign=en-jan` |
| LinkedIn 中文 | `?utm_source=linkedin&utm_campaign=zh-jan` |
| 小紅書 | `?utm_source=xiaohongshu&utm_campaign=jan` |
| 大學社團 | `?utm_source=club&utm_campaign=學校英文縮寫`，例如 `qut` |

**寫法**
- 只用小寫英文、數字、`-`、`_`、`.`。中文會被去掉，`utm_source` 全是中文就不會記錄。
- 網址已經有 `?` 時，後面改用 `&`，例如 `/jobs?entry=1&utm_source=linkedin&utm_campaign=en-jan`。
- 不要放姓名、email 或任何個人資料。
- 第 4 節範本裡的網址沒有加，發文前請自己換上。Reddit 讀者看得到網址參數，若版規不允許追蹤連結，就用原網址，改看 Traffic sources 的 referrer。

**怎麼看數字**

| 欄位 | 意思 |
|---|---|
| Visits | 從這個來源開始的造訪（一個瀏覽器分頁算一次） |
| Viewed jobs | 其中有打開 `/jobs` 的 |
| New sign-ups | 這段期間新建立的帳號，歸給註冊前 30 天內最後一個非 Direct 的來源。舊會員不算 |
| Saved jobs | 這些新帳號目前收藏的職缺數，下方是人數 |
| Apply clicks | 點開徵才頁的次數，同一次造訪同一職缺只算一次。**不等於已投遞** |
| Confirmed applications | 新會員自己確認「已投遞」的筆數（需先套用 043） |
| Visits that became sign-ups | 新註冊 ÷ 造訪 |

- 只計入按下「Accept all」且沒開 Do Not Track 的人，實際人數會更多。
- 滿 30 人次才會顯示百分比。各平台的人同意 cookie 的比例可能不同，差距小就不要下結論。
- **No source recorded** 是查不到來源的新帳號：沒同意 cookie、換裝置註冊，或在開始記錄前就加入。總註冊數包含這些人。

| 用途 | 頁面 |
|---|---|
| 看職缺 | `/jobs` |
| 只看初階 | `/jobs?entry=1` |
| 市場數字與來源 | `/au-insights` |
| 工作權用語說明 | `/au-insights?tab=visa` |
| 482 薪資門檻 | `/au-insights/salary-checker` |

---

## 4. 貼文範本

### 4.1 Reddit r/cscareerquestionsOCE（English）

**Title:** I read the work-rights wording on 626 Australian IT ads. 93% didn't say anything

> I'm a developer in Brisbane and came here as an international student. I built a site that collects Australian IT ads, so I counted what they say about work rights (23 Dec 2026):
>
> - 581 of 626 didn't mention it
> - 45 asked for citizenship, PR or a security clearance
> - 0 clearly offered sponsorship
> - 29 were internship, graduate or junior roles
>
> Big caveat: most ads reach me through an aggregator that only passes on the first 500 characters. Anything further down is counted as "didn't say", so the zero doesn't mean nobody sponsors. It's also my collection, not the whole market.
>
> For the wider picture, ACS reported 5,743 online ICT ads in October, a record low in the Jobs and Skills Australia index: https://ia.acs.org.au/article/2026/australian-tech-job-ads-hit-new-historic-low.html
>
> My takeaway is to ask about work rights before spending an evening on a tailored application. If you hire: is there a reason ads leave this out?
>
> The site is free to browse without an account: https://gradland.au/jobs. I made it, so I'm biased. Tell me what's wrong with it.

### 4.2 Reddit r/AusVisa（English）

這個版重視正確性。不要談個案，不要拿職缺當主題。

**Title:** What common work-rights phrases in Australian job ads usually mean (485 / 482)

> These phrases confuse a lot of people, so here is a plain-English list. This is general information, not migration advice.
>
> - **"Must have full working rights"**: often fine on a 485, but it usually means they won't sponsor. Tell them when your visa ends.
> - **"Citizens or permanent residents only"**: temporary visa holders usually can't apply, even with full work rights.
> - **"Baseline / NV1 clearance required"**: in practice, citizens only.
> - **"Sponsorship available"**: ask which visa, which occupation code, and when they would nominate.
> - **Nothing stated**: ask before you write a tailored application.
>
> On a 482 Core Skills nomination the salary floor is A$79,423 until 30 June 2027, and the employer has to pay the market rate if that's higher. Source: https://immi.homeaffairs.gov.au/visas/employing-and-sponsoring-someone/sponsoring-workers/nominating-a-position/salary-requirements
>
> Check your own conditions in VEVO, and use a registered agent for anything about your case. Corrections welcome.
>
> Disclosure: I run a job site for international IT grads. I can share it if the mods are happy with that.

### 4.3 LinkedIn（English）

> International computing graduates in Australia find full-time work less often than domestic graduates: 44.4% against 81.5% for coursework postgraduates, about 4 to 6 months after finishing (QILT, 2025).
>
> The survey doesn't tell us why. It also counts jobs outside IT.
>
> One thing I can see is the job ads. I collected 626 Australian IT ads, and 581 said nothing about work rights in the text I received. Applicants have to guess or ask.
>
> If you're hiring, one line fixes it: who can apply, and whether you would consider sponsorship.
>
> I'm building Gradland to make this easier to see. It shows what each ad says about work rights, plus market figures with their sources. Free to browse, no account needed.
>
> QILT report and link in the comments.

第一則留言放：QILT 報告連結、`https://gradland.au/au-insights`。

### 4.4 LinkedIn（繁體中文）

> 國際生從澳洲資訊相關碩士畢業後，約 4 到 6 個月內有全職工作的比例是 44.4%，本地生是 81.5%（QILT，2025）。
>
> 這份調查沒有說明原因，也包含 IT 以外的工作。
>
> 我能看到的是職缺廣告。我收集了 626 則澳洲 IT 職缺，其中 581 則在我拿到的內容裡，完全沒提到工作權。求職者只能猜，或是自己問。
>
> 如果你正在招人，多寫一行就有幫助：誰可以應徵，以及是否考慮擔保。
>
> 我做了 Gradland，把每則廣告怎麼寫工作權整理出來，市場數字也都附上來源。不用註冊就能看。

### 4.5 小紅書（繁體；發文前可轉簡體）

**標題（20 字內）：** 澳洲IT職缺，93%沒寫工作權

> 我在布里斯本做開發，以前也是留學生。
>
> 12/23 我數了自己網站收錄的 626 則澳洲 IT 職缺：
> 📌 581 則沒寫工作權
> 📌 45 則限公民、PR 或要安全審查
> 📌 29 則是實習、畢業生或初階
>
> 先說限制：很多廣告我只拿得到前 500 字，後面才寫的會漏掉。這也不是全澳洲的職缺。
>
> 投之前可以這樣看👇
> 1️⃣ 看到 "citizens or PR only"，先跳過
> 2️⃣ 看到 "full working rights"，485 可能可以投，但別期待擔保
> 3️⃣ 什麼都沒寫，先寄信問，再花時間改履歷
>
> 簽證條件以 Home Affairs 為準，個案請找註冊移民代理。
>
> 網站是我自己做的，不用註冊就能看。
>
> #澳洲留學 #澳洲找工作 #485簽證 #IT求職 #布里斯本

配圖：3 張以內，用網站截圖或純文字圖。不放公司商標，不用「必看」「保證」。站外連結規則常變，發文前先確認；不能放就不放，也不要用暗號繞過。

### 4.6 大學社團：給幹部的私訊（English）

> Hi [name], I'm Henry, a developer in Brisbane and a QUT Master of Computer Science graduate (2024).
>
> I made a free site for international IT students looking for work in Australia. It lists IT jobs, shows what each ad says about work rights, and links every market figure to its source.
>
> Would a 20-minute session on reading work-rights wording in job ads be useful to your members? No sales pitch and no sign-up. If a link in your newsletter suits you better, that works too.
>
> Have a look first and tell me if anything is wrong: https://gradland.au/jobs

### 4.7 大學社團：群組貼文（English + 中文）

> **Applying for IT jobs on a student visa or 485?**
> Before you write a tailored application, check what the ad says about work rights. If it says nothing, email and ask first.
> This free site shows the wording for each ad: https://gradland.au/jobs (made by Henry, a QUT graduate; no account needed)
>
> **用學生簽證或 485 找 IT 工作？**
> 改履歷之前，先看廣告怎麼寫工作權。沒寫就先寄信問。
> 這個免費網站會列出每則廣告的寫法：https://gradland.au/jobs（QUT 校友 Henry 製作，不用註冊）

---

## 5. 發文順序

不要同一天全部發。每次發完留時間回覆，再改下一篇。

| 週 | 平台 | 理由 |
|---|---|---|
| 第 1 週（1 月初） | 2 至 3 個大學社團幹部私訊 | 人少，容易拿到真實意見，先修錯誤 |
| 第 2 週 | r/cscareerquestionsOCE | 讀者會挑戰數字，適合檢查說法 |
| 第 3 週 | LinkedIn 英文，隔兩天中文 | 可同時接觸招聘者 |
| 第 4 週 | r/AusVisa、小紅書 | 前幾週修正後再發 |
| 之後每週一 | 職缺週報的重點 | 週報合併上線後才開始 |

聖誕到新年期間職缺少，不建議在 12 月底發文。

## 6. 回覆常見問題

| 問題 | English | 中文 |
|---|---|---|
| 會賣我的資料嗎？ | Browsing jobs needs no account. The privacy page lists what is stored if you sign up. | 看職缺不用註冊。註冊後會存什麼，寫在隱私權頁。 |
| 要錢嗎？ | Job browsing and market pages are free. Some AI tools are paid. | 看職缺與市場頁免費，部分 AI 工具要付費。 |
| 為什麼擔保職缺這麼少？ | Few ads say so, and I often get only the start of the ad. Ask the employer. | 廣告很少寫，而且我常常只拿到開頭。請直接問雇主。 |
| 我符合資格嗎？ | I can't advise on your case. Check VEVO, or a registered agent at mara.gov.au. | 我不能判斷個案。請查 VEVO，或到 mara.gov.au 找註冊代理。 |
| 數字錯了 | Thanks. Which one? I'll check the source and post a correction. | 謝謝，是哪一個？我會查來源並公開更正。 |

## 7. 怎麼判斷有沒有用

先看第 3 節的 Results by channel：各平台帶來多少人看職缺、註冊、收藏和確認投遞，不看讚數。每個平台少於 30 人次時只看人數，不算比例。

| 訊號 | 下一步 |
|---|---|
| 有人指出錯誤 | 當天查證，更正貼文與網站 |
| 有人點進來但沒看職缺 | 檢查落地頁是否對應貼文內容 |
| 被版主移除 | 不重發，私訊詢問原因 |
| 兩週內沒有人收藏或投遞 | 先改產品，不要增加發文 |
