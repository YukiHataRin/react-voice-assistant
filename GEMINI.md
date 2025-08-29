# 專案結構分析

這是一個使用 React、Vite 和 TypeScript 建構的語音助理前端應用程式。其核心功能是透過麥克風接收使用者語音，將其轉換為文字，然後發送到後端 API 進行處理，並以串流方式顯示大型語言模型 (LLM) 的回應。

## 容器組件 (Container Components)

### `src/App.tsx`
這是應用的主要容器與狀態管理中心。它負責：
- **整體佈局**: 使用 Flexbox 建立頁面結構，包含標頭、主要互動區和側邊建議欄。
- **狀態管理**:
    - 管理語音識別狀態 (`isListening`, `transcript`, `statusMessage`, `error`)。
    - 管理 LLM 回應狀態 (`llmResponse`, `isThinking`)。
- **核心邏輯**:
    - 使用 `useSpeechRecognition` 鉤子 (hook) 來控制語音識別的流程。
    - 當語音識別結束後，觸發 `getLlmResponse` 函式。
    - `getLlmResponse` 函式透過 `fetch` API 將識別出的文字傳送到後端 (`http://127.0.0.1:8000/api/chat`)。
    - 以非同步串流的方式接收並即時更新 LLM 的回應。
- **組件組合**: 組合 `Header`、`Touchpad` 和 `SuggestionCard` 等組件來建構完整的用戶介面，並將相關的狀態和函式作為 props 傳遞給它們。

## 展示組件 (Presentational Components)

### `src/components/Header.tsx`
- **功能**: 顯示應用程式頂部的標題列，包含一個資訊圖標 (`InfoIcon`) 和「語音助理」的標題。

### `src/components/SuggestionCard.tsx`
- **功能**: 顯示一張卡片，提供用戶可以嘗試的語音指令範例 (例如：「明天天氣如何？」)，以引導使用者。

### `src/components/Touchpad.tsx`
- **功能**: 這是最主要的互動區域。
    - 包含一個巨大的圓形觸控板和中間的麥克風按鈕 (`MicIcon`)。
    - 使用者點擊此區域的按鈕來啟動語音識別。
    - 當處於聆聽狀態時，會顯示一個 CSS 動畫 (`listening-animation`)。
    - 在聆聽或後端處理期間，按鈕會被禁用，防止重複觸發。

### `src/components/icons/*.tsx`
- **功能**: 這些是純粹的 SVG 圖標組件 (`InfoIcon.tsx`, `MicIcon.tsx`)，用於在其他組件中嵌入向量圖形，保持介面的一致性與可擴展性。

## 鉤子 (Hooks)

### `src/hooks/useSpeechRecognition.ts`
- **功能**: 這是實現語音識別功能的核心邏輯，被封裝成一個可重用的自定義鉤子。
- **技術細節**:
    - 封裝了瀏覽器原生的 `Web Speech API` (`window.SpeechRecognition` 或 `window.webkitSpeechRecognition`)。
    - 在 `useEffect` 中初始化識別器，並設定語言為 `zh-TW` (繁體中文)。
    - 管理多個與語音識別相關的狀態，如 `isListening` (是否在聽)、`transcript` (識別結果)、`statusMessage` (給使用者的狀態提示) 和 `error` (錯誤狀態)。
    - 處理 API 的各種事件 (`onstart`, `onend`, `onerror`, `onresult`) 來更新狀態。
    - 提供一個 `startListening` 函式，讓組件可以從外部啟動語音識別。
