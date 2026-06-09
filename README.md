# antigravity-cli-statusline-andy 🚀

專為 `antigravity-cli`（Gemini 終端機 AI 助手）設計的精美、高度模組化、多語系狀態欄（Status Line）客製化腳本。

這套自訂狀態欄提供了比預設狀態欄更豐富、美觀且實用的資訊展示，並具備智慧換行與極速渲染特性。

---

## ✨ 特色功能

- 🌐 **多語系原生支持**：內建支援**繁體中文 (`zh-tw`)**、英文 (`us`)、日文 (`jp`)，隨您的 `settings.json` 設定自動切換。
- 🧱 **高度模組化架構**：不再是單一巨大的腳本。架構拆分為核心控制器、欄位註冊表、顏色管理器、設定檔解析器與配額快取，擴充新欄位輕而易舉。
- ⚡ **即時 API 剩餘額度監控**：
  - 透過背景異步任務自動輪詢 `antigravity-cli` 的本地語言伺服器（Language Server），即時獲取您當前模型的 API 剩餘額度百分比與重置倒數。
  - 本地快取機制，渲染狀態欄時**完全無感、零延遲**，不影響 CLI 的互動速度。
- 🎨 **精美 ANSI 終端配色**：
  - 智慧色彩指示：API 額度與 Context 剩餘量會根據百分比自動由綠（充足）變黃、橙、紅（緊繃）。
  - 模型品牌配色：自動辨識並套用 Gemini (藍)、Claude (橘) 與 GPT (綠) 的專屬品牌 ANSI 色彩。
- 📏 **智慧自動換行**：自動偵測終端機寬度（避開邊距），當顯示欄位過多或終端機視窗縮小時，會以**完整功能模組為單位自動折行**，絕不發生截斷或雜亂。
- 📊 **豐富的狀態欄位 (Fields)**：
  - **專案資訊**：顯示當前目錄名稱 (`project-path`) 與完整路徑 (`project-full-path`)。
  - **版本控制**：即時顯示目前所在 Git 分支 (`git-branch`)。
  - **模型與方案**：顯示當前使用的 AI 模型名稱 (`model-name`) 與訂閱方案等級 (`plan_tier`，如 FREE, PRO, ULTRA 等)。
  - **Context 視窗**：統計當前已使用 Context 百分比 (`context-used`)、當前 Token 統計與總大小 (`token-count`)。
  - **額度控制**：即時 API 剩餘額度 (`quota`) 以及重置倒數 (`quota-reset-countdown`)。
  - **硬體佔用**：監控 `antigravity-cli` 的實體記憶體（RAM）使用量 (`memory-usage`)。

---

## 📂 檔案目錄結構

```text
~/projects/statusline-andy/
├── statusline-andy.mjs      # 狀態欄啟動進入點、版面排列與智慧換行核心
├── fetch-local-quota.mjs    # 背景異步輪詢本地 Language Server 獲取 API 額度
├── package.json             # 專案 npm 描述檔 (100% 零外部套件依賴，極速輕量)
├── .gitignore               # 忽略快取與暫存檔
└── statusline/              # 模組化程式碼目錄
    ├── colors.mjs           # 終端機顏色配置、品牌色彩匹配與 ANSI 寬度計算
    ├── config.mjs           # 解析全域與專案級 settings.json
    ├── context.mjs          # 匯整元數據、快取、Git 資訊以建立渲染上下文
    ├── fields.mjs           # 所有顯示欄位（Fields）的多語系渲染定義
    ├── quota.mjs            # 讀取 API 配額快取與背景異步調用
    └── utils.mjs            # 執行緒與 Git 偵測、記憶體佔用計算等輔助工具
```

---

## 🛠️ 安裝與設定步驟

### 1. 複製專案到您的專案目錄
這一步您已經完成，專案已建立於：
`~/projects/statusline-andy/`

### 2. 配置您的 `settings.json`
打開您 `antigravity-cli` 的全域設定檔（通常位於 `~/.gemini/settings.json`），並將 `statusLine` 區塊與 `ui` 區塊更新如下：

```json
{
  "statusLine": {
    "type": "command",
    "command": "node /Users/will/projects/statusline-andy/statusline-andy.mjs",
    "enabled": true
  },
  "ui": {
    "language": "zh-tw",
    "footer": {
      "items": [
        "project-path",
        "git-branch",
        "model-name",
        "quota",
        "quota-reset-countdown",
        "context-used",
        "token-count",
        "memory-usage",
        "plan_tier"
      ]
    }
  }
}
```

> [!NOTE]
> 請確保將上面 `command` 中的 `/Users/will/` 路徑更換為您的實際使用者家目錄路徑。

---

## ⚙️ 可用的自訂欄位說明

您可以自由調整 `ui.footer.items` 陣列中的欄位順序與內容，自訂專屬於您的狀態列：

| 欄位 ID | 說明 | 範例輸出 (zh-tw) |
| :--- | :--- | :--- |
| `project-path` | 當前專案資料夾名稱 | `專案: statusline-andy` |
| `project-full-path` | 當前專案完整絕對路徑 | `專案路徑: /Users/will/projects/statusline-andy` |
| `git-branch` | 當前 Git 分支名稱 | `分支: main` |
| `model-name` | 當前 AI 模型（附品牌色彩） | `模型: Gemini 3.5 Flash (Low)` |
| `quota` | 當前模型 API 可用額度百分比 | `API 可用額度: 92%` |
| `quota-reset-countdown` | API 額度重置倒數時間 | `API 重置倒數: 2h 15m` |
| `context-used` | Context 視窗已用百分比 | `Context: 4.2%` |
| `token-count` | 已用 Token / 視窗總上限 | `Tokens: 43.5k / 1.0M` |
| `memory-usage` | Antigravity 的記憶體使用量 | `記憶體: 124MB` |
| `plan_tier` | 當前使用的訂閱方案 | `方案: PRO` |

---

## 💡 運作原理解析

1. **零延遲快取**：
   當狀態列渲染時，它會讀取預先儲存在 `~/.gemini/tmp/real_quota_cache.json` 的 API 配額。如果快取逾期（超過 30 秒），它會默默啟動一個**獨立的、與主執行緒分離的背景進程**去執行 `fetch-local-quota.mjs`。
2. **與 CLI 伺服器對話**：
   `fetch-local-quota.mjs` 會自動掃描作業系統中正在運行的 `agy` (antigravity-cli) 及 `language_server` 進程，抓取其啟動參數中的 `--csrf_token` 與正在監聽的 TCP 連接埠。
3. **安全 RPC 請求**：
   抓取成功後，背景腳本會向本地的 Language Server 發送安全的本地 RPC (`GetUserStatus`) 請求，直接取得最精確的 API 剩餘用量與重置倒數。這讓您不需打開瀏覽器網頁，就能在終端機內隨時掌握餘額！

---

## 📄 開源授權

本專案採用 [MIT License](LICENSE) 授權。歡迎自由修改、擴充與分享！
