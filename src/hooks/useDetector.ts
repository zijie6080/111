import { useMemo } from 'react';
import { AhoCorasick } from '../utils/ahoCorasick';
import {
  ALL_ENTRIES,
  CATEGORY_META,
  type WordEntry,
} from '../data';
import type { Hit, RiskCategory } from '../data/types';

/** 检测结果汇总 */
export interface DetectionResult {
  /** 全部命中(已按出现位置排序,去重叠) */
  hits: Hit[];
  /** 命中总数(去重叠后) */
  total: number;
  /** 按分类分组:分类 -> 该类命中列表 */
  byCategory: Record<RiskCategory, Hit[]>;
  /** 命中过的分类(保持 CATEGORY_META 的顺序),供结果面板遍历 */
  hitCategories: RiskCategory[];
}

/**
 * 构建 Aho-Corasick 自动机(仅在词库变化时构建一次并缓存)。
 * 词条统一转小写以实现大小写不敏感匹配;因 ASCII 转小写不改变
 * 码点数量,命中下标对原文仍然有效。
 */
function useAutomaton(): AhoCorasick<RiskCategory> {
  return useMemo(() => {
    const ac = new AhoCorasick<RiskCategory>();
    const seen = new Set<string>();
    for (const { word, category } of ALL_ENTRIES as WordEntry[]) {
      const key = `${category}:${word.toLowerCase()}`;
      if (seen.has(key)) continue; // 同类去重
      seen.add(key);
      ac.add(word.toLowerCase(), category);
    }
    ac.build();
    return ac;
  }, []);
}

/**
 * 去除重叠命中:当多个命中区间重叠时(如「最」与「最好」),
 * 优先保留更长的词,以便高亮与计数更符合用户直觉。
 * 输入需已按 start 升序;返回不重叠的命中列表。
 */
function dedupeOverlaps(hits: Hit[]): Hit[] {
  const sorted = [...hits].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    return b.end - a.end; // 同起点优先长词
  });

  const result: Hit[] = [];
  let lastEnd = -1;
  for (const hit of sorted) {
    if (hit.start >= lastEnd) {
      result.push(hit);
      lastEnd = hit.end;
    }
  }
  return result;
}

const EMPTY_BY_CATEGORY = (): Record<RiskCategory, Hit[]> =>
  CATEGORY_META.reduce(
    (acc, meta) => {
      acc[meta.key] = [];
      return acc;
    },
    {} as Record<RiskCategory, Hit[]>,
  );

/**
 * 违禁词检测 hook。
 * @param text 待检测文本(通常传入防抖后的值)
 * @returns 结构化检测结果
 */
export function useDetector(text: string): DetectionResult {
  const automaton = useAutomaton();

  return useMemo(() => {
    if (!text) {
      return {
        hits: [],
        total: 0,
        byCategory: EMPTY_BY_CATEGORY(),
        hitCategories: [],
      };
    }

    // 小写文本用于匹配,下标对原文有效(ASCII 转小写不改变码点数)
    const matches = automaton.search(text.toLowerCase());

    const rawHits: Hit[] = matches.map((m) => ({
      word: m.pattern,
      category: m.payload,
      start: m.start,
      end: m.end,
    }));

    const hits = dedupeOverlaps(rawHits);

    const byCategory = EMPTY_BY_CATEGORY();
    for (const hit of hits) {
      byCategory[hit.category].push(hit);
    }

    const hitCategories = CATEGORY_META.filter(
      (meta) => byCategory[meta.key].length > 0,
    ).map((meta) => meta.key);

    return { hits, total: hits.length, byCategory, hitCategories };
  }, [text, automaton]);
}
