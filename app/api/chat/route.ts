import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEEPSEEK_URL = "https://api.deepseek.com/chat/completions";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

interface ChatBody {
  apiKey?: string;
  model?: string;
  messages?: ChatMessage[];
  temperature?: number;
}

/**
 * Thin pass-through proxy to DeepSeek.
 *
 * The browser sends the user's own API key in the body; we forward the request
 * to DeepSeek and stream the SSE response straight back. The key is never
 * stored or logged — it only lives in transit for this single request, which is
 * required because DeepSeek does not allow cross-origin browser calls.
 */
export async function POST(req: NextRequest) {
  let body: ChatBody;
  try {
    body = (await req.json()) as ChatBody;
  } catch {
    return json({ error: "请求体不是合法的 JSON" }, 400);
  }

  const { apiKey, messages } = body;
  const model = body.model || "deepseek-chat";

  if (!apiKey) {
    return json({ error: "缺少 API Key，请在设置中填写你的 DeepSeek Key。" }, 400);
  }
  if (!Array.isArray(messages) || messages.length === 0) {
    return json({ error: "messages 不能为空" }, 400);
  }

  let upstream: Response;
  try {
    upstream = await fetch(DEEPSEEK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        temperature: body.temperature ?? 0.8,
      }),
    });
  } catch {
    return json({ error: "无法连接 DeepSeek 服务，请检查网络。" }, 502);
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => "");
    const hint =
      upstream.status === 401
        ? "API Key 无效或已过期。"
        : upstream.status === 402
        ? "DeepSeek 账户余额不足。"
        : `DeepSeek 返回错误（${upstream.status}）。`;
    return json({ error: hint, detail: detail.slice(0, 500) }, upstream.status || 502);
  }

  // Pipe the raw SSE stream straight back to the client.
  return new Response(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

function json(data: unknown, status: number) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
