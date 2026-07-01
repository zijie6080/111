import type { DetectionResult } from '../hooks/useDetector';
import { CATEGORY_META_MAP } from '../data';
import type { Hit } from '../data/types';
import { hitKey } from './HighlightedText';

interface ResultPanelProps {
  result: DetectionResult;
  /** 输入框是否有内容(空文案时给出引导态) */
  hasText: boolean;
  /** 点击某命中词 → 定位到原文 */
  onLocate: (hit: Hit) => void;
  /** 当前激活的命中 key */
  activeKey: string | null;
}

/**
 * 功能1 的结果面板:命中总数 + 按分类分组列出命中词 + 点击定位。
 * 同一个词多次命中会合并展示,并标注出现次数。
 */
export default function ResultPanel({
  result,
  hasText,
  onLocate,
  activeKey,
}: ResultPanelProps) {
  const { total, byCategory, hitCategories } = result;

  // 未输入:引导态
  if (!hasText) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-200 bg-white/60 p-6 text-center text-sm text-neutral-400">
        粘贴文案后,这里会实时显示命中的违禁词与风险分类。
      </div>
    );
  }

  // 已输入但零命中:安全态
  if (total === 0) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
        <span className="text-xl">✅</span>
        <div>
          <p className="text-sm font-medium">未检测到违禁词</p>
          <p className="text-xs text-emerald-600/80">
            仅基于当前种子词库,发布前仍建议人工复核。
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* 命中总览 */}
      <div className="flex items-center justify-between rounded-2xl bg-xhs px-4 py-3 text-white shadow-sm">
        <span className="text-sm">共命中违禁词</span>
        <span className="text-2xl font-bold tabular-nums">
          {total}
          <span className="ml-1 text-sm font-normal">个</span>
        </span>
      </div>

      {/* 按分类分组 */}
      {hitCategories.map((cat) => {
        const meta = CATEGORY_META_MAP[cat];
        const hits = byCategory[cat];
        const grouped = groupByWord(hits);

        return (
          <div
            key={cat}
            className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
          >
            <div className="flex items-center justify-between px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                <span className="text-sm font-medium text-neutral-800">
                  {meta.label}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                    meta.level === 'high'
                      ? 'bg-red-100 text-red-600'
                      : 'bg-amber-100 text-amber-600'
                  }`}
                >
                  {meta.level === 'high' ? '高风险' : '易限流'}
                </span>
              </div>
              <span className="text-xs text-neutral-400">
                {hits.length} 处
              </span>
            </div>
            <p className="px-4 pb-2 text-xs text-neutral-400">{meta.desc}</p>

            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {grouped.map(({ word, occurrences }) => {
                const first = occurrences[0];
                const isActive = occurrences.some(
                  (h) => hitKey(h) === activeKey,
                );
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => onLocate(first)}
                    title="点击定位到原文"
                    className={`group inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition ${
                      isActive
                        ? 'border-xhs bg-xhs text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-xhs/50 hover:text-xhs'
                    }`}
                  >
                    <span className="font-medium">{word}</span>
                    {occurrences.length > 1 && (
                      <span
                        className={`tabular-nums ${
                          isActive ? 'text-white/80' : 'text-neutral-400'
                        }`}
                      >
                        ×{occurrences.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <p className="px-1 text-xs text-neutral-400">
        点击任一命中词可跳转定位到原文对应位置。
      </p>
    </div>
  );
}

/** 把同一个词的多次命中聚合,便于以「词 ×次数」形式展示 */
function groupByWord(hits: Hit[]): Array<{ word: string; occurrences: Hit[] }> {
  const map = new Map<string, Hit[]>();
  for (const hit of hits) {
    const list = map.get(hit.word);
    if (list) list.push(hit);
    else map.set(hit.word, [hit]);
  }
  return Array.from(map.entries()).map(([word, occurrences]) => ({
    word,
    occurrences,
  }));
}
