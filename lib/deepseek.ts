export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export interface StreamHandlers {
  onToken: (delta: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export interface StreamOptions {
  apiKey: string;
  model: string;
  messages: ChatMessage[];
  signal?: AbortSignal;
}

/**
 * Call /api/chat and parse the DeepSeek SSE stream, emitting tokens as they arrive.
 * When apiKey is empty, falls back to a local demo stream so the UI is fully
 * explorable without a real key.
 */
export async function streamChat(opts: StreamOptions, handlers: StreamHandlers): Promise<void> {
  if (!opts.apiKey) {
    return demoStream(opts, handlers);
  }

  let res: Response;
  try {
    res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        apiKey: opts.apiKey,
        model: opts.model,
        messages: opts.messages,
      }),
      signal: opts.signal,
    });
  } catch {
    handlers.onError("网络请求失败，请检查连接。");
    return;
  }

  if (!res.ok || !res.body) {
    let msg = `请求失败（${res.status}）`;
    try {
      const data = await res.json();
      if (data?.error) msg = data.error;
    } catch {
      /* ignore */
    }
    handlers.onError(msg);
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const raw of lines) {
        const line = raw.trim();
        if (!line || !line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") {
          handlers.onDone();
          return;
        }
        try {
          const json = JSON.parse(payload);
          const delta: string | undefined = json?.choices?.[0]?.delta?.content;
          if (delta) handlers.onToken(delta);
        } catch {
          /* partial JSON across chunks — ignore */
        }
      }
    }
    handlers.onDone();
  } catch (err) {
    if ((err as Error)?.name === "AbortError") {
      handlers.onDone();
    } else {
      handlers.onError("读取响应流时出错。");
    }
  }
}

/** Local demo: types out a canned in-character reply, no key required. */
async function demoStream(opts: StreamOptions, handlers: StreamHandlers): Promise<void> {
  const lastUser = [...opts.messages].reverse().find((m) => m.role === "user");
  const q = lastUser?.content?.trim() || "";
  const reply =
    `（演示模式 · 未配置 DeepSeek Key）你问我「${q || "……"}」。` +
    `此刻我只能给你一段示例回应，好让你先感受对话的模样——逐字浮现、像真人落笔。` +
    `点右上角「设置」填入你自己的 DeepSeek API Key，便能与我真正畅谈。`;

  for (let i = 0; i < reply.length; i++) {
    if (opts.signal?.aborted) break;
    handlers.onToken(reply[i]);
    // vary the cadence a little to feel human
    await sleep(reply[i] === "，" || reply[i] === "—" ? 90 : 28);
  }
  handlers.onDone();
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
