const GLM_API = "https://open.bigmodel.cn/api/paas/v4/chat/completions";
const OPENROUTER_API = "https://openrouter.ai/api/v1/chat/completions";

interface ChatEndpoint {
  name: string;
  url: string;
  apiKey: string;
  model: string;
  isOpenRouter: boolean;
}

/** 读取所有可用的智谱 GLM API Key */
export function getGlmKeys(): string[] {
  const rawList = [
    process.env.ZHIPU_API_KEY,
    process.env.ZHIPU_API_KEY_2,
    ...(process.env.ZHIPU_API_KEYS?.split(",") ?? []),
  ];
  const seen = new Set<string>();
  const keys: string[] = [];
  for (const item of rawList) {
    const k = item?.trim();
    if (k && !k.startsWith("填入") && !seen.has(k)) {
      seen.add(k);
      keys.push(k);
    }
  }
  return keys;
}

function getEndpoints(preferredSlot = 0): ChatEndpoint[] {
  const list: ChatEndpoint[] = [];
  const orKey = process.env.OPENROUTER_API_KEY?.trim();
  if (orKey && !orKey.startsWith("填入")) {
    const primaryOrModel =
      process.env.OPENROUTER_MODEL?.trim() || "nvidia/nemotron-3.5-lightning:free";
    list.push({
      name: `OpenRouter(${primaryOrModel})`,
      url: OPENROUTER_API,
      apiKey: orKey,
      model: primaryOrModel,
      isOpenRouter: true,
    });
    if (primaryOrModel !== "nvidia/nemotron-3.5-lightning:free") {
      list.push({
        name: "OpenRouter(nemotron-3.5-lightning)",
        url: OPENROUTER_API,
        apiKey: orKey,
        model: "nvidia/nemotron-3.5-lightning:free",
        isOpenRouter: true,
      });
    }
    list.push({
      name: "OpenRouter(free-router)",
      url: OPENROUTER_API,
      apiKey: orKey,
      model: "openrouter/free",
      isOpenRouter: true,
    });
  }

  const glmKeys = getGlmKeys();
  if (glmKeys.length > 0) {
    const start = ((preferredSlot % glmKeys.length) + glmKeys.length) % glmKeys.length;
    const ordered = [...glmKeys.slice(start), ...glmKeys.slice(0, start)];
    ordered.forEach((k, idx) => {
      list.push({
        name: `Zhipu(#${idx + 1})`,
        url: GLM_API,
        apiKey: k,
        model: process.env.GLM_MODEL || "glm-4-flash",
        isOpenRouter: false,
      });
    });
  }

  return list;
}

/** 是否有可用 AI 通道（OpenRouter 或 Zhipu，OpenRouter 原生支持高并发） */
export function hasParallelAiCapacity(): boolean {
  return !!process.env.OPENROUTER_API_KEY?.trim() || getGlmKeys().length >= 2;
}

export function glmReady(): boolean {
  return getEndpoints(0).length > 0;
}

function buildHeaders(ep: ChatEndpoint): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${ep.apiKey}`,
  };
  if (ep.isOpenRouter) {
    headers["HTTP-Referer"] = "https://shiguangce.vercel.app";
    headers["X-Title"] = "shiguangce";
  }
  return headers;
}

function buildBody(
  ep: ChatEndpoint,
  messages: { role: string; content: string }[],
  maxTokens: number,
  stream: boolean
) {
  const payload: Record<string, unknown> = {
    model: ep.model,
    messages,
    temperature: 0.75,
    max_tokens: maxTokens,
  };
  if (stream) payload.stream = true;
  if (ep.isOpenRouter) {
    payload.reasoning = { enabled: false };
  }
  return JSON.stringify(payload);
}

export async function glmChat(
  messages: { role: string; content: string }[],
  timeoutMs = 8500,
  preferredSlot = 0,
  maxTokens = 4096
): Promise<string | null> {
  const endpoints = getEndpoints(preferredSlot);
  if (endpoints.length === 0) return null;

  let lastErr: unknown = null;
  for (let i = 0; i < endpoints.length; i++) {
    const ep = endpoints[i];
    try {
      const res = await fetch(ep.url, {
        method: "POST",
        signal: AbortSignal.timeout(timeoutMs),
        headers: buildHeaders(ep),
        body: buildBody(ep, messages, maxTokens, false),
      });
      if (!res.ok) {
        throw new Error(`${ep.name} 调用失败 HTTP ${res.status}: ${await res.text()}`);
      }
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content ?? null;
      if (!content) {
        throw new Error(`${ep.name} 返回空内容`);
      }
      return content;
    } catch (err) {
      lastErr = err;
      if (i < endpoints.length - 1) {
        console.warn(`${ep.name} 失败，自动切换备用通道:`, err);
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

export async function glmChatStream(
  messages: { role: string; content: string }[],
  onDelta: (delta: string, fullText: string) => void,
  timeoutMs = 35000,
  preferredSlot = 1
): Promise<string | null> {
  const endpoints = getEndpoints(preferredSlot);
  if (endpoints.length === 0) return null;

  let lastErr: unknown = null;
  for (let i = 0; i < endpoints.length; i++) {
    const ep = endpoints[i];
    try {
      const res = await fetch(ep.url, {
        method: "POST",
        signal: AbortSignal.timeout(timeoutMs),
        headers: buildHeaders(ep),
        body: buildBody(ep, messages, 4096, true),
      });
      if (!res.ok || !res.body) {
        throw new Error(`${ep.name} 流式调用失败 HTTP ${res.status}: ${await res.text()}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const parsed = JSON.parse(payload);
            const delta = parsed.choices?.[0]?.delta?.content ?? "";
            if (delta) {
              fullText += delta;
              onDelta(delta, fullText);
            }
          } catch {
            // 忽略半包 JSON 行
          }
        }
      }
      if (!fullText) {
        throw new Error(`${ep.name} 流式返回空内容`);
      }
      return fullText;
    } catch (err) {
      lastErr = err;
      if (i < endpoints.length - 1) {
        console.warn(`${ep.name} 流式失败，自动切换备用通道:`, err);
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}
