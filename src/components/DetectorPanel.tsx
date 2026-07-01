import { useCallback, useRef, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { useDetector } from '../hooks/useDetector';
import HighlightedText, { hitKey } from './HighlightedText';
import ResultPanel from './ResultPanel';
import type { Hit } from '../data/types';

/**
 * 功能1:违禁词实时高亮检测
 * ------------------------------------------------------------------
 * 交互实现:透明文字的 textarea 叠放在显示高亮的 backdrop 之上,
 * 二者排版完全一致;textarea 滚动时同步 backdrop 滚动,从而实现
 * 「在输入框内直接高亮命中词」的效果。检测走 200ms 防抖。
 */
export default function DetectorPanel() {
  const [text, setText] = useState('');
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const flashTimer = useRef<number | undefined>(undefined);

  // 防抖后再检测,避免每次按键都重算
  const debounced = useDebounce(text, 200);
  const result = useDetector(debounced);

  // textarea 滚动时,同步背景高亮层的滚动位置
  const syncScroll = useCallback(() => {
    const ta = textareaRef.current;
    const bd = backdropRef.current;
    if (!ta || !bd) return;
    bd.scrollTop = ta.scrollTop;
    bd.scrollLeft = ta.scrollLeft;
  }, []);

  // 点击结果面板某词 → 滚动定位到原文并闪烁
  const locateHit = useCallback(
    (hit: Hit) => {
      const ta = textareaRef.current;
      const bd = backdropRef.current;
      if (!ta || !bd) return;

      const key = hitKey(hit);
      const mark = bd.querySelector<HTMLElement>(`[data-hit-key="${key}"]`);
      if (mark) {
        // 让命中词大致居中显示在输入框可视区
        const target =
          mark.offsetTop - bd.clientHeight / 2 + mark.offsetHeight / 2;
        ta.scrollTop = Math.max(0, target);
        syncScroll();
      }

      setActiveKey(key);
      window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => setActiveKey(null), 1200);

      // 聚焦并把光标移动到命中词起点,方便直接编辑
      ta.focus();
      const caret = charIndexToUtf16(text, hit.start);
      ta.setSelectionRange(caret, charIndexToUtf16(text, hit.end));
    },
    [text, syncScroll],
  );

  const hasText = text.trim().length > 0;

  return (
    <section className="space-y-4">
      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <label
            htmlFor="note-input"
            className="text-sm font-medium text-neutral-700"
          >
            ① 粘贴你的小红书文案
          </label>
          {hasText && (
            <button
              type="button"
              onClick={() => {
                setText('');
                textareaRef.current?.focus();
              }}
              className="text-xs text-neutral-400 hover:text-xhs"
            >
              清空
            </button>
          )}
        </div>

        {/* 叠放容器:高度自适应,最小 200px */}
        <div className="relative min-h-[220px] rounded-2xl border border-neutral-200 bg-white shadow-sm focus-within:border-xhs/60 focus-within:ring-2 focus-within:ring-xhs/15">
          <HighlightedText
            ref={backdropRef}
            text={text}
            hits={result.hits}
            activeKey={activeKey}
          />
          <textarea
            id="note-input"
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onScroll={syncScroll}
            placeholder="在此粘贴笔记正文,命中违禁词会实时标红并波浪下划线…"
            spellCheck={false}
            className="editor-shared editor-input min-h-[220px]"
          />
        </div>
        <p className="mt-2 text-xs text-neutral-400">
          全部检测在你的浏览器本地完成,文案不会上传服务器。
        </p>
      </div>

      <ResultPanel
        result={result}
        hasText={hasText}
        onLocate={locateHit}
        activeKey={activeKey}
      />
    </section>
  );
}

/**
 * 把「码点下标」转换成 textarea 需要的 UTF-16 下标。
 * 因文本可能含 emoji 等代理对,setSelectionRange 用的是 UTF-16 单元数。
 */
function charIndexToUtf16(text: string, charIndex: number): number {
  let utf16 = 0;
  let count = 0;
  for (const ch of text) {
    if (count >= charIndex) break;
    utf16 += ch.length;
    count += 1;
  }
  return utf16;
}
