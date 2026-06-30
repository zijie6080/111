# 群星会客厅 · Hall of Minds

与 30+ 位中外历史名人促膝长谈——孔子、苏格拉底、爱因斯坦、李白、尼采……
每位名人由精心编写的 **system 提示词**设定人设，对话由 **DeepSeek** 驱动。

> 用户自带 DeepSeek API Key（存浏览器本地，绝不上传服务器）。未填 Key 时进入「演示模式」，
> 可先体验完整 UI 与流式对话效果。

## 特性

- **30 位名人**，覆盖思想家 / 科学家 / 文学家 / 艺术家 / 政治家 / 军事家 / 企业家，中外各半。
  数据在 `lib/personas/`，继续追加条目即可扩展到 100+，无需改动架构。
- **真实肖像**：从 Wikimedia Commons 公开图片热链（`lib/portraits.ts`），加载失败时优雅回退为字母纹章头像。
- **3D 立体卡**：`components/TiltCard.tsx` 指针驱动的倾斜 / 透视 / 高光，纯 CSS transform，无需 3D 库。
- **流式对话**：逐字浮现、markdown 渲染、推荐问题、重新回答、停止生成。
- **本地保存**：对话历史与设置存 localStorage，刷新不丢；可一键清除。
- **暖色纸感 UI**，支持深色模式。

## 架构

```
浏览器 ──(用户的 key + messages)──▶ /api/chat (Next.js Route) ──▶ DeepSeek
        ◀──────────────  原样回传 SSE 流  ──────────────────────┘
```

DeepSeek 不允许浏览器跨域，故用 `app/api/chat/route.ts` 做**极薄透传**：仅在单次请求中
转发用户的 key，**不存储、不记录**。接口：`https://api.deepseek.com/chat/completions`，
模型 `deepseek-chat`（快）/ `deepseek-reasoner`（强）。

## 本地运行

```bash
npm install
npm run dev          # http://localhost:3000
```

打开后点右上角「设置」，填入你的 DeepSeek API Key（在 platform.deepseek.com 获取）即可真实对话。

## 部署（Vercel）

直接导入仓库一键部署即可，**无需任何服务端环境变量**（key 由用户在前端提供）。

## 目录

```
app/
  page.tsx              名人画廊（搜索 / 分类 / 地区筛选）
  chat/[id]/page.tsx    对话页（按名人 id 路由，可分享）
  api/chat/route.ts     DeepSeek 透传代理
lib/
  personas/             30 位名人数据 + Persona 类型 + buildSystemPrompt()
  portraits.ts          Wikimedia 肖像 URL 映射
  deepseek.ts           调用 /api/chat、解析 SSE、演示模式
  storage.ts            localStorage（设置 / 对话）
  markdown.ts           轻量安全的 markdown 渲染
components/             Avatar / TiltCard / CharacterCard / ChatWindow / MessageBubble / SettingsModal / ThemeToggle
```

对话内容由 AI 生成，仅供娱乐与学习，不代表历史人物本人观点。
