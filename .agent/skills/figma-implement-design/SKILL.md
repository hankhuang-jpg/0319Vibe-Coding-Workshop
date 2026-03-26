---
name: figma-implement-design
description: 精準實作 Figma 設計圖的標準工作流。
---

# Implement Design (Figma)

本技能提供了一套標準化流程，用於將 Figma 設計精準地轉化為高品質的前端程式碼。

## 核心工作流

### 步驟 1：獲取 Node ID
從 Figma URL 提取 `fileKey` 和 `node-id`。
- URL 格式：`https://figma.com/design/:fileKey/:fileName?node-id=1-2`

### 步驟 2：獲取設計上下文 (Design Context)
執行 `get_design_context(fileKey=":fileKey", nodeId="1-2")` 以獲取佈局、字體、顏色和組件結構。

### 步驟 3：捕捉視覺參考
執行 `get_screenshot(fileKey=":fileKey", nodeId="1-2")` 作為視覺還原的唯一真理來源。

### 步驟 4：下載必要資產
下載設計稿中的圖片、圖標或 SVG。**禁止使用佔位符（Placeholders）。**

### 步驟 5：轉譯為專案規範
將 Figma 數據轉化為本專案的框架（如 React + Vite）與樣式規範。優先使用現有設計系統組件。

### 步驟 6：達成 1:1 視覺還原
追求與設計稿像素級的匹配。優先考慮設計系統 Token，並在衝突時進行微調以符合視覺效果。

### 步驟 7：驗證與對照
對照截圖進行最終檢查：
- [ ] 佈局（間距、對齊、尺寸）
- [ ] 字體（字級、字重、行高）
- [ ] 顏色精確度
- [ ] 互動狀態（Hover, Active, Disabled）
- [ ] 響應式行為
- [ ] 無障礙標準 (WCAG)
