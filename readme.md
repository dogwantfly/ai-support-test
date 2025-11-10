AI Support MVP（AI 客服助理）
==============================

一個極簡的 AI 客服原型，提供前端輸入問題、後端呼叫 OpenAI 回覆，並以 `conversationId` 在記憶體中維持對話脈絡。前端採用 Tailwind（CDN）快速上樣式。

功能特色
--------
- 基本聊天介面：輸入問題、顯示回覆、送出時按鈕防連點。
- 後端 API：`POST /api/chat` 透過 OpenAI Responses API 取得回覆。
- 對話記憶：使用 `conversationId` 將最近訊息保存在記憶體（僅限同一行程）。
- 快速樣式：前端以 Tailwind CDN 套用版面與按鈕樣式。

快速開始
--------
1. 安裝依賴
   ```bash
   npm install
   ```
2. 設定環境變數
   - 新增 `.env` 並設定：
     ```
     OPENAI_API_KEY=你的_API_Key
     PORT=3000
     ```
3. 啟動伺服器
   ```bash
   node index.js
   ```
4. 前端存取
   - 選項 A：使用 Live Server 開啟 `public/index.html`，前端會自動把 API 指到 `http://localhost:3000/api/chat`。
   - 選項 B：讓 Express 服務靜態檔案（可在 `index.js` 加上 `app.use(express.static('public'))`），之後直接到 `http://localhost:3000` 使用。

API
---
- `POST /api/chat`
  - Request JSON：
    ```json
    { "message": "你的問題", "conversationId": "cid_xxx" }
    ```
  - Response JSON：
    ```json
    { "reply": "模型回覆" }
    ```

前端重點
--------
- `public/index.html` 以 Tailwind CDN 上樣式。
- 自動產生 `conversationId` 並存於 `localStorage`，每次請求一併傳給後端。
- 錯誤處理：非 2xx 會顯示錯誤文字並恢復按鈕狀態。

注意事項
--------
- 記憶體對話只在單一 Node 行程內有效，重啟後會清空；若需持久化，請改接資料庫或快取。
- 在本機開發時，若前端以 5500 埠提供靜態檔，API 必須指向 `http://localhost:3000`，否則會遇到 `405`。

Note
--------
Fine-tuning 操作問題
--------
在 OpenAI 上傳 data.jsonl 資料進行 Fine-tuning
遇到 moderation checks 問題
```
This model was blocked because it violates OpenAI’s usage policies. Check the Moderation Checks tab in your dashboard to see details on the specific checks failed. For more information, see: https://platform.openai.com/docs/guides/fine-tuning#safety-checks

Your model generated unsafe outputs when prompted. See the Moderation Checks tab for details on the failed categories.
```
-> 修改資料格式 data-v2.jsonl 再次進行 Fine-tuning 即可成功
每筆訓練資料開頭都有 system 規範。

system 裡明確限制：「不可生成成人/暴力/政治內容」→ 避免觸發 sexual 類別。

用字保持中性、無引號、無 emoji、無誇張形容詞。

每筆資料結構獨立、JSONL 單行，不可換行。