const GLM_API = "https://open.bigmodel.cn/api/paas/v4/chat/completions";

/** 读取所有可用的智谱 GLM API Key（支持 ZHIPU_API_KEY、ZHIPU_API_KEY_2、ZHIPU_API_KEYS） */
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

export function glmReady(): boolean {
  return getGlmKeys().length > 0;
}

function orderKeys(preferredSlot = 0): string[] {
  const keys = getGlmKeys();
  if (keys.length <= 1) return keys;
  const start = ((preferredSlot % keys.length) + keys.length) % keys.length;
  return [...keys.slice(start), ...keys.slice(0, start)];
}

export async function glmChat(
  messages: { role: string; content: string }[],
  timeoutMs = 8500,
  preferredSlot = 0,
  maxTokens = 4096
): Promise<string | null> {
  const keys = orderKeys(preferredSlot);
  if (keys.length === 0) return null;

  let lastErr: unknown = null;
  for (let i = 0; i < keys.length; i++) {
    const apiKey = keys[i];
    try {
      const res = await fetch(GLM_API, {
        method: "POST",
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.GLM_MODEL || "glm-4-flash",
          messages,
          temperature: 0.8,
          max_tokens: maxTokens,
        }),
      });
      if (!res.ok) {
        throw new Error(`GLM 调用失败 HTTP ${res.status}: ${await res.text()}`);
      }
      const data = await res.json();
      return data.choices?.[0]?.message?.content ?? null;
    } catch (err) {
      lastErr = err;
      if (i < keys.length - 1) {
        console.warn(`GLM Key #${i + 1} 失败，自动切换备用 Key:`, err);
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
  const keys = orderKeys(preferredSlot);
  if (keys.length === 0) return null;

  let lastErr: unknown = null;
  for (let i = 0; i < keys.length; i++) {
    const apiKey = keys[i];
    try {
      const res = await fetch(GLM_API, {
        method: "POST",
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.GLM_MODEL || "glm-4-flash",
          messages,
          temperature: 0.8,
          max_tokens: 4096,
          stream: true,
        }),
      });
      if (!res.ok || !res.body) {
        throw new Error(`GLM 流式调用失败 HTTP ${res.status}: ${await res.text()}`);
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
      return fullText || null;
    } catch (err) {
      lastErr = err;
      if (i < keys.length - 1) {
        console.warn(`GLM 流式 Key #${i + 1} 失败，自动切换备用 Key:`, err);
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}
