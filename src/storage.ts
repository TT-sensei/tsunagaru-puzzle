// 端末内の localStorage だけを使う保存層（外部送信なし）
export async function loadState<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = window.localStorage?.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function saveState<T>(key: string, value: T): Promise<void> {
  try {
    window.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // 保存できない環境ではそのまま続ける
  }
}

export function registerAutoSave(
  collect: () => Record<string, unknown>,
  opts?: { intervalMs?: number },
): void {
  const save = () => {
    try {
      const entries = collect();
      for (const [key, value] of Object.entries(entries)) {
        void saveState(key, value);
      }
    } catch {
      // ignore
    }
  };
  window.setInterval(save, opts?.intervalMs ?? 12000);
  window.addEventListener('beforeunload', save);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') save();
  });
}
