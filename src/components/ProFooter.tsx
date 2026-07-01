/**
 * 底部「升级 Pro」占位入口。
 * 目前仅为占位,后续接入付费(如更大词库、批量检测、改写建议等)。
 */
export default function ProFooter() {
  return (
    <footer className="mt-8 space-y-4">
      {/* Pro 占位卡片 */}
      <div className="rounded-2xl border border-xhs/20 bg-gradient-to-br from-xhs/5 to-xhs/[0.02] p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-neutral-800">
                升级 Pro
              </span>
              <span className="rounded bg-xhs px-1.5 py-0.5 text-[10px] font-medium text-white">
                即将上线
              </span>
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              全量违禁词库 · 一键 AI 改写建议 · 批量文案检测 · 收录趋势追踪
            </p>
          </div>
          <button
            type="button"
            disabled
            className="shrink-0 cursor-not-allowed rounded-xl bg-neutral-200 px-4 py-2 text-xs font-medium text-neutral-400"
          >
            敬请期待
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-neutral-400">
        检测结果仅基于内置词库,不构成合规建议;发布前请以平台最新规则为准。
      </p>
    </footer>
  );
}
