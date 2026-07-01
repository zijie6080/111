# 笔记安检 · 小红书违禁词检测 + 收录自查

一个**纯前端**单页工具,面向小红书博主与品牌方:发布前把文案里的违禁词实时标红,并一键跳转小红书站内搜索自查笔记是否被收录。零后端、零服务器成本,可直接部署到 Vercel / Cloudflare Pages。

## 功能

1. **违禁词实时高亮检测(免费核心)**
   - 粘贴文案即检测(200ms 防抖),命中词在输入框内**标红 + 波浪下划线**。
   - 采用 **Aho-Corasick** 多模式匹配算法,一次线性扫描找出全部命中,支持大词库、长文案。
   - 词库按 5 类组织:广告法极限词 / 医疗 / 化妆品 / 金融 / 平台敏感词。
   - 结果面板显示命中总数、按分类分组、标注风险等级,点击命中词可**定位到原文**。
   - 检测全程在浏览器本地完成,文案不上传。

2. **收录自查(半自动,规避爬虫风险)**
   - 输入笔记标题,生成直达小红书站内搜索的链接(网页 / App scheme),点击一键跳转自查。
   - 不做任何自动爬取,纯链接跳转。

## 技术栈

React 18 + Vite + TypeScript + Tailwind CSS,移动端优先。

## 本地开发

```bash
npm install
npm run dev        # 启动开发服务器
npm run build      # 产出静态站点到 dist/
npm run preview    # 预览构建产物
npm run typecheck  # 仅类型检查
```

## 部署

纯静态站点,直接部署 `dist/`:

- **Vercel**:导入仓库即可,构建命令 `npm run build`,输出目录 `dist`(仓库已含 `vercel.json`)。
- **Cloudflare Pages**:构建命令 `npm run build`,输出目录 `dist`。

## 目录结构

```
src/
├── data/                 词库(每个分类一个文件,方便扩充)
│   ├── types.ts          分类枚举与类型
│   ├── adLaw.ts          广告法极限词
│   ├── medical.ts        医疗违禁词
│   ├── cosmetics.ts      化妆品违禁词
│   ├── finance.ts        金融违禁词
│   ├── platform.ts       小红书平台敏感词
│   └── index.ts          统一词库对象 + 分类元信息
├── utils/
│   └── ahoCorasick.ts    Aho-Corasick 算法(与业务解耦,可单测)
├── hooks/
│   ├── useDebounce.ts    输入防抖
│   └── useDetector.ts    构建自动机 + 检测封装
└── components/           页面组件
```

## 如何扩充词库

- **给已有分类加词**:编辑对应文件(如 `src/data/adLaw.ts`),往数组里加词,保持每行一词方便 diff。匹配大小写不敏感,英文词只需写一种大小写。
- **新增一个分类**:
  1. 新建 `src/data/<newCategory>.ts`,导出 `string[]`;
  2. 在 `src/data/types.ts` 的 `RiskCategory` 里加上新分类的类型;
  3. 在 `src/data/index.ts` 的 `WORD_LIBRARY` 与 `CATEGORY_META` 各登记一次。

> 内置为**精简种子词库**(每类 20–30 词),仅供发布前初筛,不构成合规建议;请以平台最新规则为准。
