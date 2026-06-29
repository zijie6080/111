# 《IF HISTORY》真·AI 升级方案

> 把当前的「前端模板生成」升级为「真·开放式 AI 生成 + 真实历史照片检索」的技术方案。
> 当前线上版本仍是纯前端（`index.html` / `styles.css` / `generator.js` / `app.js`），本文件是后续升级蓝图，尚未实现。

## 一、核心矛盾先说清楚

目标是「**不存在的历史**」配「**真实历史照片**」——两者天然冲突：真实档案里不可能有
「苏联 1980 年代登陆火星」的照片。所以方案不是「找到那张不存在的照片」，而是：

> 让 Claude 把虚构事件**翻译成一组真实存在的视觉母题**（年代、材质、场景、情绪），
> 再用这些关键词去公共档案馆检索**年代质感吻合**的真实老照片，配上虚构档案说明。

效果：用户看到一张张**真实的旧照片**（真实胶片颗粒、真实历史氛围），图说把它们编织进
虚构世界。比 AI 文生图更「档案馆」、更可信，且**免费、无版权风险**（只取公共领域 / CC 授权图）。

## 二、整体架构

```
浏览器（现有前端，几乎不改）
   │  POST 一句不存在的历史
   ▼
Vercel 后端函数（藏密钥）
   ├─ /api/generate
   │     └─ 调 Claude API（claude-opus-4-8）
   │         结构化输出返回 JSON：
   │         { worldview, timeline[], interviews[], artifacts[], trailer[],
   │           photoQueries[]  ← 每张照片的检索关键词 }
   │
   └─ /api/images
         └─ 用 photoQueries 去公共档案 API 检索真实老照片
            （Wikimedia / Library of Congress / Europeana / Smithsonian）
   │
   ▼
浏览器渲染（沿用现有黑底档案馆 UI）
```

**关键点：密钥只在后端**。前端永远拿不到 API key，不会被盗刷。

## 三、两块 AI / 数据分别怎么做

### 1）开放式故事 —— Claude

- 模型：`claude-opus-4-8`（当前最强）。
- 用**结构化输出**（`output_config.format` 锁定 JSON schema），让 Claude 直接吐出干净的
  `{worldview, timeline[], interviews[], artifacts[], trailer[], photoQueries[]}`，
  前端拿来即用，不用解析自由文本。
- 长输出用**流式**（streaming），避免超时。
- 把现在的「固定模板」彻底换成「每次真正重新创作」。

### 2）真实照片 —— 公共档案检索（免费）

Claude 为每张照片产出一组检索词（年代 + 主题 + 场景，例如
`1960s underwater research station black and white`），后端拿去查这些**开放授权**图库：

| 数据源 | 内容 | 授权 | 费用 |
|---|---|---|---|
| **Wikimedia Commons** | 海量历史照片，覆盖最广 | 公共领域 / CC | 免费 |
| **Library of Congress** | 美国国会图书馆历史影像 | 多为公共领域 | 免费 |
| **Europeana** | 欧洲数千家博物馆/档案馆 | 标注每张授权 | 免费（需注册 key） |
| **Smithsonian Open Access** | 史密森尼开放藏品 | CC0 | 免费 |

后端只挑**公共领域 / CC0** 的图，套上现有胶片滤镜（颗粒、暗角、双色调）+ 虚构图说。
**无版权风险**。

> 兜底：某个检索词查不到合适真图时，回退到现有程序化 SVG，保证永远有图可显示。

## 四、成本估算

| 项目 | 费用 |
|---|---|
| **Claude API** | 约 **$0.10–0.15 / 次生成**（输入≈1.5k token、输出≈4k token，按 opus 4.8 $5/$25 每百万 token；开启提示缓存后更低）。1000 次 ≈ $100–150。 |
| **图片档案 API** | **免费**（有调用频率限制，个人用足够）。 |
| **Vercel 托管** | 个人 **免费**（Hobby 套餐）。 |
| **域名（可选）** | 约 $10–15/年，可不要。 |

固定成本几乎为零，只有 Claude 按用量付费，每份档案约一毛钱（≈ ¥0.8）。可加每日调用上限防刷量。

## 五、落地步骤（备齐密钥即可开工）

1. 申请 Anthropic API key（console.anthropic.com）；申请 Europeana 免费 key（Wikimedia / LoC 免注册）。
2. 加两个后端函数 `/api/generate`、`/api/images`，密钥放 Vercel 环境变量。
3. 前端把「本地模板引擎」换成「调后端」，UI 几乎不动。
4. 接 Vercel 部署，拿到网址，上线。
5. 加调用上限 + SVG 兜底，防刷量、防空图。

需要的密钥：Anthropic API key、Europeana key（共 2 个）。
