# Travel Planner 🌍

[English](README.md) | **繁體中文**

以 Google Sheets 為唯一旅行資料來源的旅遊行程網站。建立旅行、分享公開網址，並透過 Google Sheets 原生權限進行協作。

**一趟旅行 = 一份 Google Spreadsheet = 一個獨立網址。**

[開啟正式網站](https://itinerary-googlesheet.vercel.app/)

## 功能

- **建立旅行**：自動建立四個工作表，經明確同意後設定任何知道連結的人都可檢視。
- **每日行程**：切換日期、新增、修改、刪除、拖曳排序，以及跨日期移動活動。
- **住宿與交通**：管理多筆資料，並在每日資訊卡片顯示對應內容。
- **旅行設定**：修改名稱、副標題、日期範圍、四種主題色，以及英文／繁體中文介面。
- **多人協作**：依 Google Sheets 權限，使用每位編輯者自己的 Google 授權。
- **公開分享**：訪客不需登入；支援系統分享與複製連結。
- **雙向資料讀寫**：網站修改寫回 Sheets，直接修改 Sheets 後可重新讀取。

編輯採 **Edit → Done 儲存／Cancel 放棄**，不會自動儲存。寫入失敗不會顯示同步成功。

## 技術堆疊（Tech Stack）

| 分類         | 技術                                  | 用途                                     |
| ------------ | ------------------------------------- | ---------------------------------------- |
| 前端         | React、TypeScript                     | 互動頁面與具型別的介面邏輯               |
| 樣式         | CSS、Tailwind CSS                     | 響應式排版與旅行主題                     |
| 全端框架     | Next.js App Router                    | 伺服器渲染頁面與後端 Route Handlers      |
| 登入         | Google OAuth 2.0、google-auth-library | 登入、憑證驗證及更新                     |
| 旅行資料     | Google Sheets API                     | 讀寫四個旅行工作表                       |
| 檔案權限     | Google Drive API                      | 公開分享與原生編輯能力檢查               |
| 檔案授權     | Google Picker                         | 必要時讓應用程式取得指定試算表的存取授權 |
| 登入狀態儲存 | Upstash Redis                         | 加密登入流程、Session 與短期建立進度     |
| 拖曳互動     | dnd-kit                               | 滑鼠、觸控與鍵盤排序                     |
| 部署         | Vercel                                | Next.js 正式環境部署                     |
| 版本管理     | Git、GitHub                           | 原始碼版本紀錄與部署整合                 |
| 開發工具     | Yarn 1.22.22、Prettier                | 套件管理與一致的程式碼格式               |

不另建旅行資料庫。Redis 用於登入與短期操作狀態；Google Sheets 仍是持久旅行內容的唯一來源。

## 系統架構（Architecture Overview）

```mermaid
flowchart TD
    Browser[瀏覽器：React 介面] -->|公開讀取或登入後請求| Server[Vercel 上的 Next.js 伺服器]
    Server -->|登入與憑證交換| OAuth[Google OAuth 2.0]
    Server -->|公開讀取：伺服器 API Key／寫入：目前使用者 OAuth| Sheets[Google Sheets API：旅行資料]
    Server -->|分享與編輯能力檢查| Drive[Google Drive API]
    Server -->|加密登入資料與短期狀態| Redis[Upstash Redis]
    Browser -->|必要時選取檔案| Picker[Google 檔案授權流程]
    Picker -->|授權回呼| Server
```

公開讀取不使用擁有者憑證。寫入由伺服器使用目前使用者的 OAuth 授權執行。Google Token 與 Client Secret 留在伺服器；瀏覽器只持有不含 Token 的 Session 識別碼。

## 本機開發

需要 Node.js 20.9 以上與 Yarn 1.22.22。

```sh
git clone https://github.com/chuang0830/Itinerary_Googlesheets.git
cd Itinerary_Googlesheets
yarn install --frozen-lockfile
cp .env.example .env.local
```

設定自己的 Google Cloud 憑證後啟動：

```sh
yarn dev
```

開啟 [http://localhost:3000](http://localhost:3000)，設定步驟見 [Google OAuth 指南](docs/google-oauth-setup.md)。

開發服務接受區域網路連線。同一個 Wi-Fi 的手機可使用 `http://YOUR_LAN_IP:3000/{spreadsheetId}` 查看公開旅行。目前的 localhost OAuth 設定不支援透過區域網路 IP 登入；登入請使用 localhost 或正式 HTTPS 網站。

### 環境變數

| 變數                       | 用途                                                                |
| -------------------------- | ------------------------------------------------------------------- |
| `AUTH_URL`                 | 網站來源；本機為 `http://localhost:3000`，正式環境為固定 HTTPS 網址 |
| `GOOGLE_CLIENT_ID`         | Google OAuth 網頁應用程式 Client ID                                 |
| `GOOGLE_CLIENT_SECRET`     | Google OAuth Client Secret                                          |
| `GOOGLE_SHEETS_API_KEY`    | 伺服器公開讀取使用的 API Key，應限制為 Sheets API                   |
| `UPSTASH_REDIS_REST_URL`   | Redis REST 連線網址                                                 |
| `UPSTASH_REDIS_REST_TOKEN` | 可寫入的 Redis REST Token                                           |
| `SESSION_ENCRYPTION_KEY`   | 隨機 32 bytes 金鑰的 Base64 字串                                    |

啟用 Google Sheets API、Google Drive API，以及檔案選取流程需要的 Google Picker API。OAuth 重新導向 URI 設為 `{AUTH_URL}/api/auth/callback`。

本機可不設定 Redis；此時 Session 儲存在程序記憶體，重啟後需重新登入。正式環境登入必須設定全部三個 Redis／加密變數。不可提交 `.env.local`，也不可替伺服器機密變數加上 `NEXT_PUBLIC_` 前綴。

## 試算表資料結構

| 工作表           | 欄位或設定                                                                                                |
| ---------------- | --------------------------------------------------------------------------------------------------------- |
| `Settings`       | `Key`、`Value`；包含 `tripName`、`subtitle`、`startDate`、`endDate`、`themeColor`、`language`             |
| `Itinerary`      | `Date`、`Activity`、`MapURL`                                                                              |
| `Accommodation`  | `Name`、`City`、`CheckIn`、`CheckOut`、`MapURL`                                                           |
| `Transportation` | `Type`、`From`、`To`、`DepartureDate`、`DepartureTime`、`ArrivalDate`、`ArrivalTime`、`Carrier`、`Number` |

日期以 `YYYY-MM-DD` 純文字寫入，交通另有時間欄位。新試算表不包含 `BookingURL`；舊欄位不再讀寫。

行程不使用持久化 ID、UUID、Order 或時間欄位。**同一天的活動順序由 Sheets 實際列順序決定。** 網站儲存時依日期升冪排列，並保留使用者指定的同日順序。住宿包含入住當晚，不包含退房當晚。

## 登入與權限

1. 訪客不需登入，即可查看符合格式的公開試算表。
2. 使用 Google OAuth 登入；`drive.file` 可能需要先選取目標檔案，應用程式才能存取。
3. 後端檢查目前帳號的編輯能力，每次寫入都使用該帳號自己的憑證。
4. 已確認只有檢視權限的帳號不能編輯；新增或移除編輯者使用 Google Sheets 原生共用設定。

選取檔案不會授予 Google Sheets 編輯者權限。無法讀取成員名單，也不代表已確認該帳號只有檢視權限。

正式 Session 加密後才存入 Redis。公開試算表可由任何知道連結的人讀取，請勿儲存敏感個資。Google OAuth 發布與驗證需另外設定，不會隨 Vercel 部署自動完成。

## 專案結構

```text
app/                    頁面、API 路由與全域樣式
  [spreadsheetId]/       行程、住宿、交通與設定
  api/                   登入、建立旅行與讀寫端點
components/
  auth/                  登入狀態與帳號頭像
  itinerary/             活動列表與編輯互動
  shared/                共用圖示與同步狀態
  trip/                  工具列、日期欄位、選擇器、預覽與旅行頁面
  privacy/               隱私權介面
lib/
  auth/                  OAuth、Session 與登入流程
  google/                Sheets 與 Drive 整合
  trip/                  驗證、排序、衝突檢查與多語系
    locales/             en.ts 與 zh-TW.ts
 tests/                  自動測試
 docs/                   架構與功能指南
```

多語系使用固定英文代號，例如 `t('tripName')`。使用者輸入的旅行內容不會自動翻譯。

## 常用指令

| 指令                | 用途                           |
| ------------------- | ------------------------------ |
| `yarn dev`          | 啟動開發服務，允許區域網路連線 |
| `yarn test`         | 執行自動測試                   |
| `yarn typecheck`    | TypeScript 型別檢查            |
| `yarn format`       | 使用 Prettier 格式化           |
| `yarn format:check` | 檢查格式                       |
| `yarn build`        | 正式建置                       |
| `yarn start`        | 啟動正式建置的服務             |

專案包含 VS Code 儲存時格式化設定，需安裝推薦的 Prettier 擴充套件。

## 部署

將 GitHub 專案匯入 Vercel，使用 `yarn install --frozen-lockfile` 安裝、`yarn build` 建置。另行設定正式環境變數與 Google OAuth 正式回呼網址。

詳見 [Vercel 部署](docs/vercel-deployment.md)與 [Redis Session](docs/redis-session-setup.md)。

## 版本狀態與限制

第一版核心功能已實作，並經專案擁有者驗收。**真實同步失敗與多人同時修改衝突情境尚未進行手動驗收。** 模擬失敗的自動測試不能取代這些驗證。

- 不支援即時多人共同編輯或 WebSocket 更新；直接修改 Sheets 後需重新讀取。
- 寫入前重新讀取並比對內容摘要。此流程無法使用 Sheets 的原子條件式交易，因此仍有多人同時寫入的競態。
- 成員資訊能否取得由 Google 權限決定。
- 不包含旅行 Dashboard、預算管理或 AI 行程生成。
- Clone 專案不會取得服務憑證。自行部署者需設定自己的服務，並管理額度、費用與流量。

## 詳細文件

以下功能文件維持英文：

- [系統架構](docs/architecture.md)
- [Google OAuth 設定](docs/google-oauth-setup.md)
- [共用檔案授權](docs/shared-file-authorization.md)
- [建立旅行](docs/phase3-create-trip.md)
- [公開行程讀取](docs/phase4-public-itinerary.md)
- [行程編輯](docs/phase5-itinerary-edit.md)
- [住宿與交通](docs/phase6-accommodation-transportation.md)
- [網站設定](docs/settings-page.md)
- [分享](docs/sharing.md)
- [介面語言](docs/trip-language.md)
