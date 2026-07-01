import Header from './components/Header';
import DetectorPanel from './components/DetectorPanel';
import IndexCheck from './components/IndexCheck';
import ProFooter from './components/ProFooter';

/**
 * 页面组装:移动端优先的单列布局,桌面端居中限宽。
 *  - 功能1:违禁词实时高亮检测
 *  - 功能2:收录自查
 *  - 底部:升级 Pro 占位
 */
export default function App() {
  return (
    <div className="min-h-screen bg-neutral-50">
      <main className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
        <Header />

        <DetectorPanel />

        <div className="my-8 border-t border-dashed border-neutral-200" />

        <IndexCheck />

        <ProFooter />
      </main>
    </div>
  );
}
