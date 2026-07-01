import { useEffect, useState } from 'react';

/**
 * 防抖 hook:输入值停止变化 delay 毫秒后才更新返回值。
 * 用于「输入即检测」时避免每次按键都重算(默认 200ms)。
 */
export function useDebounce<T>(value: T, delay = 200): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
