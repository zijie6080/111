import { TOTAL_WORD_COUNT } from '../data';

/** 顶部:工具名 + 一句话说明 + 词库规模 */
export default function Header() {
  return (
    <header className="mb-6 text-center">
      <div className="mb-2 inline-flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-xhs text-lg text-white">
          安
        </span>
        <h1 className="text-xl font-bold tracking-tight text-neutral-900">
          笔记安检
        </h1>
      </div>
      <p className="text-sm text-neutral-500">
        小红书发布前违禁词检测 · 收录自查,本地实时检测不上传文案
      </p>
      <p className="mt-1 text-xs text-neutral-400">
        当前种子词库共 {TOTAL_WORD_COUNT} 词 · 覆盖广告法 / 医疗 / 化妆品 / 金融 / 平台敏感词
      </p>
    </header>
  );
}
