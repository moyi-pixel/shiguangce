import { glmChat } from "@/lib/glm";
import {
  AlbumContent,
  INTERVIEW_QUESTIONS,
  Scene,
  TAG_PRESETS,
} from "@/lib/questions";

/** 无 GLM key 时的演示样例（UI 可完整跑通，内容为预置文案） */
export const MOCK_ALBUM: AlbumContent = {
  title: "普通而滚烫的一年",
  subtitle: "献给每一个认真生活的普通人",
  scenes: [
    {
      month: "1月",
      title: "新年第一顿火锅",
      text: "你和朋友围着一锅热气立下 flag，那年说过的话，后面都算数。",
    },
    {
      month: "3月",
      title: "第一次独自出差",
      text: "你在陌生城市的清晨醒来，忽然发现自己比想象中更能扛事。",
    },
    {
      month: "6月",
      title: "项目上线的深夜",
      text: "凌晨两点的屏幕亮着，你和同事击掌——没人看见的坚持，都被记下来了。",
    },
    {
      month: "9月",
      title: "家门口的桂花开了",
      text: "你闻到桂花的那个瞬间，忽然原谅了这一年所有的不完美。",
    },
    {
      month: "11月",
      title: "学会说“不”",
      text: "你第一次拒绝了不想要的安排，世界没有崩塌，你却轻松了很多。",
    },
  ],
  curve: [7, 5, 4, 8, 6],
  tag: { name: "烟火收集者", emoji: "🏮", blurb: "你把平凡日子过出了光" },
};

const SYSTEM_PROMPT = `你是「周年拾光册」的叙事编辑，负责把普通用户关于过去一年的回答，写成温柔、克制、有画面感的回忆册文案。规则：
- 全程用第二人称"你"称呼用户
- 每段 text ≤60字，不堆形容词，写具体的小事和瞬间
- 人格标签必须从给定的12个里选最贴切的一个，不许自创
- 只输出 JSON，不要输出任何解释或代码块标记

JSON 格式：
{"title":"≤12字总标题","subtitle":"≤16字副标题","scenes":[{"month":"几月","title":"≤10字","text":"≤60字"}],"curve":[每个scene对应1~10情绪值],"tag":{"name":"标签名","emoji":"一个表情","blurb":"≤30字标签注解"}}
scenes 取 5~7 个，覆盖用户回答里最有画面的时刻，情绪要有起伏。

可选标签：${TAG_PRESETS.join("、")}`;

function buildMessages(answers: string[]) {
  const numbered = answers
    .map(
      (a, i) =>
        `${i + 1}. 问：${INTERVIEW_QUESTIONS[i] ?? "自由补充"}\n   答：${a || "（略过）"}`
    )
    .join("\n");
  return [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: `以下是用户对 ${answers.length} 个问题的回答：\n${numbered}` },
  ];
}

function parseAlbum(raw: string): AlbumContent | null {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const obj = JSON.parse(m[0]);
    const scenes: Scene[] = Array.isArray(obj.scenes)
      ? obj.scenes
          .slice(0, 7)
          .map((s: Record<string, unknown>) => ({
            month: String(s.month ?? ""),
            title: String(s.title ?? ""),
            text: String(s.text ?? ""),
          }))
          .filter((s: Scene) => s.text)
      : [];
    if (scenes.length < 3 || !obj.tag?.name) return null;
    const curve: number[] = Array.isArray(obj.curve)
      ? scenes.map((_, i) => {
          const n = Number(obj.curve[i]);
          return Number.isFinite(n) ? Math.max(1, Math.min(10, n)) : 5;
        })
      : scenes.map(() => 5);
    return {
      title: String(obj.title ?? "我的周年拾光册").slice(0, 16),
      subtitle: String(obj.subtitle ?? "").slice(0, 24),
      scenes,
      curve,
      tag: {
        name: String(obj.tag.name),
        emoji: String(obj.tag.emoji ?? "✨").slice(0, 4),
        blurb: String(obj.tag.blurb ?? "").slice(0, 40),
      },
    };
  } catch {
    return null;
  }
}

export async function generateAlbum(
  answers: string[]
): Promise<{ content: AlbumContent; source: "glm" | "mock" }> {
  try {
    const raw = await glmChat(buildMessages(answers), 15000);
    if (raw) {
      const parsed = parseAlbum(raw);
      if (parsed) return { content: parsed, source: "glm" };
    }
  } catch (err) {
    console.warn("GLM 长卷生成超时或失败，回退演示样例:", err);
  }
  return { content: MOCK_ALBUM, source: "mock" };
}
