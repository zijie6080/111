/**
 * 词库类型定义
 * ------------------------------------------------------------------
 * 每个违禁词分类都归属一个 RiskCategory。
 * 词库文件(adLaw.ts / medical.ts ...)只需导出一个 string[],
 * 由 data/index.ts 统一挂载到对应分类上。
 */

/** 风险分类标识 */
export type RiskCategory =
  | 'adLaw' // 广告法极限词
  | 'medical' // 医疗违禁词
  | 'cosmetics' // 化妆品违禁词
  | 'finance' // 金融违禁词
  | 'platform'; // 小红书平台敏感词

/** 分类的展示元信息 */
export interface CategoryMeta {
  /** 分类标识 */
  key: RiskCategory;
  /** 中文名称,用于结果面板分组标题 */
  label: string;
  /** 一句话说明该分类的风险 */
  desc: string;
  /**
   * 风险等级:
   *  high   — 明确违规,平台/监管高风险(如极限词、医疗功效)
   *  medium — 较易触发限流或需谨慎(如平台引流词)
   */
  level: 'high' | 'medium';
  /** 该分类高亮/标签使用的 Tailwind 颜色类前缀对应的主色(十六进制) */
  color: string;
}

/** 单条命中记录 */
export interface Hit {
  /** 命中的词 */
  word: string;
  /** 所属分类 */
  category: RiskCategory;
  /** 在原文中的起始下标(闭区间起点) */
  start: number;
  /** 在原文中的结束下标(开区间终点,即 start + word.length) */
  end: number;
}
