import { useMemo, useState } from 'react';

/**
 * 功能2:收录自查(半自动,纯链接跳转,不做任何爬取)
 * ------------------------------------------------------------------
 * 用户输入笔记标题 → 生成直达小红书站内搜索的链接:
 *   - 网页版:https://www.xiaohongshu.com/search_result?keyword=xxx
 *   - App 版:xhsdiscover://search/result?keyword=xxx(部分设备可唤起 App)
 * 用户点击后自行在小红书内查看该标题是否能被搜索到,以判断是否被收录。
 */
export default function IndexCheck() {
  const [title, setTitle] = useState('');
  const keyword = title.trim();
  const hasKeyword = keyword.length > 0;

  const webUrl = useMemo(
    () =>
      `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(
        keyword,
      )}`,
    [keyword],
  );
  const appUrl = useMemo(
    () => `xhsdiscover://search/result?keyword=${encodeURIComponent(keyword)}`,
    [keyword],
  );

  return (
    <section className="space-y-4">
      <div>
        <label
          htmlFor="title-input"
          className="mb-2 block text-sm font-medium text-neutral-700"
        >
          ② 输入笔记标题,一键跳转小红书自查收录
        </label>
        <input
          id="title-input"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="粘贴你已发布的笔记标题…"
          className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-[15px] outline-none transition focus:border-xhs/60 focus:ring-2 focus:ring-xhs/15"
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <a
          href={hasKeyword ? webUrl : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!hasKeyword}
          onClick={(e) => {
            if (!hasKeyword) e.preventDefault();
          }}
          className={`flex-1 rounded-2xl px-4 py-3 text-center text-sm font-medium transition ${
            hasKeyword
              ? 'bg-xhs text-white hover:bg-xhs/90'
              : 'cursor-not-allowed bg-neutral-100 text-neutral-300'
          }`}
        >
          在小红书搜索该标题 ↗
        </a>
        <a
          href={hasKeyword ? appUrl : undefined}
          aria-disabled={!hasKeyword}
          onClick={(e) => {
            if (!hasKeyword) e.preventDefault();
          }}
          className={`rounded-2xl border px-4 py-3 text-center text-sm font-medium transition ${
            hasKeyword
              ? 'border-xhs/40 text-xhs hover:bg-xhs/5'
              : 'cursor-not-allowed border-neutral-100 text-neutral-300'
          }`}
        >
          尝试在 App 内打开
        </a>
      </div>

      {/* 判断说明 */}
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-xs leading-relaxed text-neutral-500">
        <p className="mb-1 font-medium text-neutral-600">如何判断是否被收录?</p>
        跳转到小红书后,用<span className="text-neutral-700">笔记完整标题</span>
        搜索:若在结果中能<span className="text-neutral-700">找到你自己的这篇笔记</span>
        ,说明已被正常收录;若怎么翻都搜不到,则可能未收录或被限流,建议检查文案是否命中上方违禁词后再考虑重发。
      </div>
    </section>
  );
}
