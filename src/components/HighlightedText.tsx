import { Fragment, forwardRef, useMemo } from 'react';
import type { Hit } from '../data/types';

interface HighlightedTextProps {
  /** 原始文本 */
  text: string;
  /** 已去重叠、按位置排序的命中列表 */
  hits: Hit[];
  /**
   * 当前被点击定位的命中 key(`${start}-${end}`)。
   * 匹配到的片段会加上 hit-active 类做闪烁高亮。
   */
  activeKey?: string | null;
}

/** 生成命中的唯一 key */
export function hitKey(hit: Hit): string {
  return `${hit.start}-${hit.end}`;
}

/**
 * 高亮背景层:把文本按命中区间切成「普通片段」与「命中片段」渲染。
 * 与输入 textarea 叠放,二者排版一致以实现精确对齐。
 *
 * 注意:下标基于「码点」(与 AC 自动机一致),因此用 Array.from
 * 切分后再按下标 slice,才能正确处理 emoji 等代理对字符。
 */
const HighlightedText = forwardRef<HTMLDivElement, HighlightedTextProps>(
  function HighlightedText({ text, hits, activeKey }, ref) {
  const segments = useMemo(() => {
    const chars = Array.from(text);
    const sorted = [...hits].sort((a, b) => a.start - b.start);

    type Seg =
      | { type: 'plain'; text: string }
      | { type: 'hit'; text: string; hit: Hit };
    const segs: Seg[] = [];
    let cursor = 0;

    for (const hit of sorted) {
      if (hit.start > cursor) {
        segs.push({ type: 'plain', text: chars.slice(cursor, hit.start).join('') });
      }
      segs.push({
        type: 'hit',
        text: chars.slice(hit.start, hit.end).join(''),
        hit,
      });
      cursor = hit.end;
    }
    if (cursor < chars.length) {
      segs.push({ type: 'plain', text: chars.slice(cursor).join('') });
    }
    return segs;
  }, [text, hits]);

  return (
    <div ref={ref} className="editor-shared editor-backdrop" aria-hidden="true">
      {segments.map((seg, i) => {
        if (seg.type === 'plain') {
          return <Fragment key={i}>{seg.text}</Fragment>;
        }
        const key = hitKey(seg.hit);
        return (
          <mark
            key={i}
            data-hit-key={key}
            className={`hit-mark${activeKey === key ? ' hit-active' : ''}`}
          >
            {seg.text}
          </mark>
        );
      })}
      {/* 结尾补一个换行,保证 textarea 末尾空行时高度对齐 */}
      {'\n'}
    </div>
  );
});

export default HighlightedText;
