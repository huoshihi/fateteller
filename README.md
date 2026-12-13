<div align="center">

<br />

<h1>素 箋 · 命 理 日 曆</h1>
<p><strong>SuJian — Everyday BaZi Almanac & Gemini AI Consultation</strong></p>

<p>
  <em>「程式精準排盤，AI 溫潤解惑；把東方子平八字與老黃曆，化作每天翻閱的日常手札。」</em>
</p>

<p>
  <a href="https://huoshihi.github.io/fateteller/">
    <img src="https://img.shields.io/badge/Live_Demo-立即體驗-B83B2A?style=for-the-badge&logo=githubpages&logoColor=white" alt="Live Demo" />
  </a>
  <a href="https://github.com/huoshihi/fateteller/actions/workflows/deploy.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/huoshihi/fateteller/deploy.yml?style=for-the-badge&label=Pages%20Deploy&color=3F6B4E" alt="Deploy Status" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-231F1D?style=flat-square&logo=react&logoColor=FAF7F2" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3A5E75?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6-9A6F43?style=flat-square&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-3F6B4E?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Gemini_SDK-@google/genai-B83B2A?style=flat-square&logo=googlegemini&logoColor=white" alt="@google/genai" />
  <img src="https://img.shields.io/badge/Architecture-Zero--Backend_BYOK-6E655B?style=flat-square" alt="Zero-Backend BYOK" />
</p>

<br />

</div>

---

## 為什麼做「素箋」？

市面上的 AI 算命網站常有兩個痛點：**直接叫 LLM 算農曆與節氣導致八字排錯**，或是**介面充滿玄學壓迫感、算完一次就不再打開**。

**素箋（SuJian）** 以「**溫潤宣紙極簡風**」與「**純前端零後端架構**」重新設計現代人的日常命理工具：

- **曆法算盤 × AI 解讀嚴格分離**：所有節氣交接、四柱／三柱干支、十神、藏干、納音與老黃曆宜忌皆由曆法引擎在瀏覽器即時精準演算，**0 幻覺、0 API 費用**；再將結構化命盤上下文餵給 Google Gemini Interactions API 進行個人化推演與問事。
- **誠實的「三柱論命」模式**：不知道出生時辰不需硬填預設值——系統會自動切換為**年、月、日三柱（六字）**，五行統計不摻水，並於系統指令嚴格要求 AI 不臆測時柱、子女宮或晚年定數。
- **100% 純靜態・BYOK 隱私優先**：無任何後端伺服器。你的生辰書籤、當日運勢快取與 Gemini API Key 皆僅存於瀏覽器 `localStorage`，請求由瀏覽器直連 Google 官方 API。

---

## 核心功能一覽

| 模組 | 說明 | 是否需要 API Key |
| :--- | :--- | :---: |
| **運勢月曆 & 任意日期切換** | 整月網格標註農曆、節氣、流日五行、黃道吉日、六合順日與沖本命日，點選任一天即看當日詳情與排待辦 | 免 Key 免費使用 |
| **流年 × 十二流月節奏** | 依天文節氣排出全年 12 流月干支與順勢／平穩／宜守狀態，並可請 AI 深度剖析指定月份重點運勢 | 節奏免 Key / AI 解析需 Key |
| **今日待辦・順時而行** | 記錄當日要做的事，自動建議不沖本命的現代吉時與老黃曆宜忌提醒，可一鍵請 AI 排行動節奏 | 待辦免 Key / 排程需 Key |
| **今日老黃曆・宜忌** | 即時顯示農曆、節氣、今日干支、黃道／黑道值神、沖煞，並主動標示是否沖本人年支或日支 | 免 Key 免費使用 |
| **現代時辰吉凶時間軸** | 將傳統 12 時辰對照現代 24 小時區間，高亮「此刻」時段，一眼分辨**吉時／宜靜／沖本人** | 免 Key 免費使用 |
| **今日穿搭色票 & 貴人方位** | 依個人五行平衡推薦國畫礦物色穿搭色票，搭配今日財神、喜神、貴人方位與生活節奏小叮嚀 | 免 Key 免費使用 |
| **每日一籤・素箋靈感籤筒** | 內建 24 首典雅籤詩，可默念心事抽取今日素箋，並可選請 AI 結合你的八字與流日解籤 | 抽籤免 Key / 解籤需 Key |
| **八卦起卦 & 誠心擲筊** | 周易六十四卦金錢起卦（自動推演動爻與變卦）＋紅木筊杯單次／連三聖筊請示；**無 API Key 僅顯卦象與筊果、不解讀** | 起卦擲筊免 Key / AI 解讀需 Key |
| **八字命盤詳解** | 完整四柱或三柱論命視圖、十神、藏干、納音、國畫礦物色五行能量條與大運節奏參考 | 免 Key 免費使用 |
| **日常擇日小幫手** | 內建簽約、面試、搬家、剪髮、出遊等 8 大生活情境，掃描未來 14／30 天自動避開沖本命日 | 免 Key 免費使用 |
| **AI 個人化今日運勢** | 結合個人命盤與今日流日，以 Structured Output 產生指數、判詞、四維度評析與專屬宜忌（同日自動快取） | 需填入 Gemini Key |
| **清談問事 & 抉擇小幫手** | 串流逐字多輪問事，內建**二選一／行動時機評估模式**，從日主性格盲點冷靜拆解選項利弊 | 需填入 Gemini Key |
| **多人書籤 & 雙人相處指南** | 本機儲存伴侶、家人、夥伴命盤，即時對照五行互補並串流產出務實的日常溝通建議 | 對照免 Key / 解析需 Key |
| **問事手札 & JSON 備份** | 一鍵收藏 AI 問事／抉擇／靈籤／運勢並撰寫事後覆盤心得，支援 JSON 備份匯出與還原（不含 API Key） | 免 Key 免費使用 |

---

## 系統架構

```mermaid
flowchart LR
    U["使用者輸入<br/>西元生日 / 時辰可選"] --> E["本機曆法排盤引擎<br/>lunar-javascript + 繁中詞庫"]
    E --> UI["免 Key 即時呈現<br/>八字盤・老黃曆・現代吉時・擇日・穿搭色票"]
    E --> CTX["結構化命盤上下文<br/>明確標註三柱/四柱規則"]
    CTX --> LS[("瀏覽器 localStorage<br/>命盤書籤・API Key・同日運勢快取")]
    CTX --> G["@google/genai<br/>Gemini Interactions API (BYOK)"]
    G -->|Structured Output JSON| F["AI 專屬今日運勢"]
    G -->|Streaming + previous_interaction_id| Q["清談問事 / 抉擇幫手 / 相處指南"]
```

---

## Gemini AI 接口設計（BYOK）

本專案採用最新官方 **`@google/genai` SDK** 與 **Interactions API（`ai.interactions.create`）**，支援三種模型與兩種解讀語氣即時切換：

| 模型 ID | 定位 | 適用情境 |
| :--- | :--- | :--- |
| `gemini-4-hydrogen` | **推薦預設** | 速度與命理推演深度最均衡，繁體中文表達自然細膩 |
| `gemini-3.5-flash-lite` | **極速省額度** | 最低延遲與最高額度效率，適合日常快查與高頻問事 |
| `gemini-4-neon` | **深度解析** | 更深層次的多維度推理，適合重大抉擇與雙人關係剖析 |

- **解讀語氣切換**：支援「**現代溫和解析**（白話務實）」與「**傳統古風批命**（茶室書卷雅談）」。
- **省額度智慧快取**：個人化今日運勢以 `生辰 + 時辰 + 性別 + 日期 + 模型 + 語氣` 作為快取鍵，同一天重整不重複消耗 Token。
- **零中繼隱私**：前往 [Google AI Studio](https://aistudio.google.com/apikey) 申請免費 API Key 後，於網站右上角「設定 AI Key」貼上即可啟用。

---

## 視覺美學・溫潤宣紙極簡風

以現代線裝書與國畫礦物顏料為靈感，屏除高飽和霓虹與雜亂裝飾，打造耐看且具呼吸感的日常介面：

| 色彩角色 | 視覺名稱 | 色碼 |
| :--- | :--- | :--- |
| 頁面底色 | 溫潤宣紙米白 | `#FAF7F2` |
| 墨字主色 | 柔墨黑 | `#231F1D` |
| 印記點綴 | 硃砂印泥紅 | `#B83B2A` |
| 五行・木 | 松煙青綠 | `#3F6B4E` |
| 五行・火 | 硃砂赤紅 | `#B54534` |
| 五行・土 | 赭石暖褐 | `#9A6F43` |
| 五行・金 | 淡鎏金白 | `#8C7644` |
| 五行・水 | 黛青墨藍 | `#3A5E75` |

---

## 快速開始（本機開發）

### 環境需求
- Node.js `>= 20`（建議 `22+`）

### 安裝與啟動
```bash
# 1. 下載專案
git clone https://github.com/huoshihi/fateteller.git
cd fateteller

# 2. 安裝相依套件
npm install

# 3. 啟動本機開發伺服器
npm run dev
```

### 打包純靜態成品
```bash
npm run build
```
建置完成後，純靜態檔案會輸出至 `dist/`，且已透過 `vite.config.ts` 設定 `base: './'` 與 vendor 拆包，可直接部署至 **GitHub Pages**、**Cloudflare Pages**、**Vercel** 或任何靜態託管服務。

---

## GitHub Pages 自動部署

專案已內建 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)：

1. Fork 或推送至你的 GitHub Repository。
2. 前往 **Settings → Pages → Build and deployment → Source**，選擇 **GitHub Actions**。
3. 每次推送到 `main` 分支，GitHub Actions 會自動完成 `npm ci` → `npm run build` → 發布至 Pages。

---

## 專案目錄結構

```text
fateteller/
├── .github/workflows/
│   └── deploy.yml                # GitHub Pages 自動建置與部署流程
├── public/
│   └── .nojekyll                 # 避免 Jekyll 干擾靜態資源
├── src/
│   ├── components/
│   │   ├── ApiSettingsModal.tsx  # BYOK Gemini API Key、模型與語氣設定
│   │   ├── BaZiChartView.tsx     # 四柱／三柱排盤、五行能量條與大運視圖
│   │   ├── CalendarFlowView.tsx  # 運勢月曆（任意日期切換）與流年十二流月節奏
│   │   ├── ConsultRoom.tsx       # AI 串流問事室與抉擇小幫手（二選一）
│   │   ├── DailyLotView.tsx      # 每日一籤・素箋靈感籤筒與 AI 結合八字解籤
│   │   ├── DailyTodoCard.tsx     # 今日待辦・順時而行（自動對應吉時與宜忌）
│   │   ├── DatePickerHelper.tsx  # 未來 14/30 天日常擇日（自動避沖）
│   │   ├── DivinationView.tsx    # 八卦六十四卦起卦、誠心擲筊與 AI 解卦／解筊
│   │   ├── JournalView.tsx       # 問事手札・覆盤心得與 JSON 備份還原
│   │   ├── ProfileModal.tsx      # 多人命盤書籤新增、編輯與切換
│   │   ├── RelationshipView.tsx  # 雙人五行對照與相處溝通指南
│   │   ├── SimpleMarkdown.tsx    # AI 回覆輕量排版渲染器
│   │   └── TodayOverview.tsx     # 今日總覽：待辦、老黃曆、穿搭色票、吉時與 AI 運勢
│   ├── lib/
│   │   ├── baziEngine.ts         # 八字排盤、老黃曆、時辰時間軸與擇日核心引擎
│   │   ├── fortuneLots.ts        # 24 首原創典雅素箋籤詩庫
│   │   ├── iching.ts             # 周易六十四卦、八卦五行與金錢卦演算法
│   │   ├── geminiService.ts      # @google/genai Interactions API 封裝
│   │   ├── storage.ts            # localStorage 書籤、待辦、手札與 JSON 備份工具
│   │   └── traditional.ts        # 曆法繁體中文化對照表與國畫五行色票定義
│   ├── App.tsx                   # 主介面與頁籤狀態協調
│   ├── index.css                 # 宣紙主題樣式與字體定義
│   ├── types.ts                  # 全域 TypeScript 型別定義
│   └── main.tsx                  # React 進入點
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts                # 相對路徑 base 與 vendor chunk 拆包配置
```

---

## 免責聲明

本專案提供的八字排盤、傳統黃曆與 AI 解析結果旨在作為日常生活節奏整理、自我覺察與多角度思辨之參考工具，不構成醫療、法律、財務或重大人生決策之保證。

---

<div align="center">
  <sub>Built with craft, warm paper, and calm curiosity · <a href="https://huoshihi.github.io/fateteller/">素箋・命理日曆</a></sub>
</div>
