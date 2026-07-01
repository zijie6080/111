/**
 * 词库统一出口
 * ------------------------------------------------------------------
 * - CATEGORY_META:分类的展示元信息(顺序即结果面板的展示顺序)
 * - WORD_LIBRARY:按分类组织的词库对象 { adLaw: [...], medical: [...] }
 * - ALL_ENTRIES:扁平化后的 { word, category } 列表,供 AC 自动机构建
 *
 * 扩充词库:
 *  1. 编辑对应分类文件(如 src/data/adLaw.ts)追加词条即可;
 *  2. 若要新增一个分类:新建文件导出 string[],在下方 WORD_LIBRARY
 *     与 CATEGORY_META 各登记一次,并在 types.ts 的 RiskCategory 中加类型。
 */
import type { CategoryMeta, RiskCategory } from './types';
import { adLawWords } from './adLaw';
import { medicalWords } from './medical';
import { cosmeticsWords } from './cosmetics';
import { financeWords } from './finance';
import { platformWords } from './platform';

/** 按分类组织的词库 */
export const WORD_LIBRARY: Record<RiskCategory, string[]> = {
  adLaw: adLawWords,
  medical: medicalWords,
  cosmetics: cosmeticsWords,
  finance: financeWords,
  platform: platformWords,
};

/** 分类元信息(数组顺序 = 展示顺序) */
export const CATEGORY_META: CategoryMeta[] = [
  {
    key: 'adLaw',
    label: '广告法极限词',
    desc: '《广告法》禁用的绝对化用语,几乎必判违规',
    level: 'high',
    color: '#ff2442',
  },
  {
    key: 'medical',
    label: '医疗违禁词',
    desc: '非医疗产品不得宣称的治疗、功效类表述',
    level: 'high',
    color: '#e11d48',
  },
  {
    key: 'cosmetics',
    label: '化妆品违禁词',
    desc: '普通化妆品禁止的医疗/速效/绝对化功效宣称',
    level: 'high',
    color: '#db2777',
  },
  {
    key: 'finance',
    label: '金融违禁词',
    desc: '保本保息、稳赚等收益承诺类高风险表述',
    level: 'high',
    color: '#c026d3',
  },
  {
    key: 'platform',
    label: '平台敏感词',
    desc: '引流、导流、诱导交易等易限流不收录的运营词',
    level: 'medium',
    color: '#f59e0b',
  },
];

/** 快速按 key 查元信息 */
export const CATEGORY_META_MAP: Record<RiskCategory, CategoryMeta> =
  CATEGORY_META.reduce(
    (acc, meta) => {
      acc[meta.key] = meta;
      return acc;
    },
    {} as Record<RiskCategory, CategoryMeta>,
  );

/** 扁平化词条列表,供构建 Aho-Corasick 自动机 */
export interface WordEntry {
  word: string;
  category: RiskCategory;
}

export const ALL_ENTRIES: WordEntry[] = (
  Object.keys(WORD_LIBRARY) as RiskCategory[]
).flatMap((category) =>
  WORD_LIBRARY[category].map((word) => ({ word, category })),
);

/** 词库总词数(去重前),用于顶部统计展示 */
export const TOTAL_WORD_COUNT = ALL_ENTRIES.length;
