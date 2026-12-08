const GLM_API = "https://open.bigmodel.cn/api/paas/v4/chat/completions";

export function glmReady(): boolean {
  const key = process.env.ZHIPU_API_KEY;
  return !!key && !key.startsWith("填入");
}

export async function glmChat(
  messages: { role: string; content: string }[],
  timeoutMs = 8500
): Promise<string | null> {
  if (!glmReady()) return null;
  const res = await fetch(GLM_API, {
    method: "POST",
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.ZHIPU_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.GLM_MODEL || "glm-4-flash",
      messages,
      temperature: 0.8,
      max_tokens: 4096,
    }),
  });
  if (!res.ok) {
    throw new Error(`GLM 调用失败 HTTP ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? null;
}
