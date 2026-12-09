import { getGlmKeys, glmChat } from "@/lib/glm";
import {
  AlbumContent,
  INTERVIEW_QUESTIONS,
  Scene,
  TAG_PRESETS,
} from "@/lib/questions";

/** 无 GLM key 时的演示样例（具体人物：林晚，27岁，杭州独立插画师） */
export const MOCK_ALBUM: AlbumContent = {
  title: "画室灯火与西湖晚风",
  subtitle: "27岁杭州插画师林晚 · 2026拾光册",
  scenes: [
    {
      month: "1月",
      title: "河坊街的铜锅约定",
      text: "1月19日夜里，在杭州河坊街「南星老灶」，你和发小陈屿喝完桂花米酒后在草稿本背面立约：今年交出第一本个人绘本。你在访谈里说：“当时手边只有三十张废稿，心里慌得要命，可还是想赌一把。”",
    },
    {
      month: "3月",
      title: "G7506次高铁的返程重写",
      text: "3月14日雨天，你拎着画筒坐 G7506 次高铁去上海试稿，编辑周敏只说了句“分镜太散，回去重推”。返程车厢晃着昏黄的灯，你在小桌板上把六十四页分镜一页页拆开重写。",
    },
    {
      month: "5月",
      title: "门把手上的小米粥",
      text: "5月22日，余杭五常六楼画室，连续熬四个通宵后急性肠胃炎挂水回来，门把手上挂着邻居阿婆留的一保温桶热小米粥。你记在备忘录里：“在异乡被接住，真的只要一碗粥的温度。”",
    },
    {
      month: "7月",
      title: "茅家埠的样书油墨香",
      text: "7月18日傍晚在西湖茅家埠木栈道，《夏夜风筝》精装样书第一次送到手里。你拍给舟山老家的妈妈，她在语音里笑着喊“我们晚晚真棒”，那一晚的蝉鸣突然格外温柔。",
    },
    {
      month: "9月",
      title: "白马湖书展的橘子糖",
      text: "9月28日滨江白马湖独立书展 B12 展位暴雨漏水，一个扎马尾的小读者蹲在桌前翻了三遍画册，临走悄悄塞给你一颗橘子糖。你说：“那一刻觉得上半年所有返工都值了。”",
    },
    {
      month: "11月",
      title: "第一次对免费加画说不",
      text: "11月9日下午在五常画室微信群，合作方临时要求免费加八张商用图，你把报价单截屏发过去，平静回复“需按新排期结算”。下楼吃碗片儿川，觉得整个人轻了十斤。",
    },
  ],
  curve: [7, 4, 5, 9, 8, 9],
  tag: {
    name: "烟火收集者",
    emoji: "🏮",
    blurb: "27岁的杭州插画师林晚，把画室灯火与西湖晚风收进同一本年轮",
  },
};

const SYSTEM_PROMPT = `你是「周年拾光册」的叙事编辑，负责把普通用户关于过去一年的回答，写成温柔、克制、有画面感的回忆册文案。规则：
- 全程用第二人称"你"称呼用户
- 每段 text ≤60字，不堆形容词，写具体的小事和瞬间
- 人格标签必须从给定的12个里选最贴切的一个，不许自创
- 只输出 JSON，不要输出任何解释或代码块标记

JSON 格式：
{"title":"≤12字总标题","subtitle":"≤16字副标题","scenes":[{"month":"几月","title":"≤10字","text":"≤60字"}],"curve":[每个scene对应1~10情绪值],"tag":{"name":"标签名","emoji":"一个表情","blurb":"≤30字标签注解"}}
scenes 取 5~6 个，覆盖用户回答里最有画面的时刻，情绪要有起伏。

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

function buildHalfMessages(answers: string[], part: "first" | "second") {
  if (part === "first") {
    const slice = answers.slice(0, 3);
    const numbered = slice
      .map((a, i) => `${i + 1}. 问：${INTERVIEW_QUESTIONS[i]}\n   答：${a || "（略）"}`)
      .join("\n");
    return [
      {
        role: "system",
        content: `你是「周年拾光册」的叙事编辑，负责写相册的【前 3 个场景】与总标题/标签。全程第二人称"你"，每段 text ≤60字，写具体瞬间。标签必须从以下12个里选：${TAG_PRESETS.join("、")}。只输出纯 JSON：
{"title":"≤12字总标题","subtitle":"≤16字副标题","scenes":[{"month":"1~6月","title":"≤10字","text":"≤60字"}],"curve":[3个1~10数字],"tag":{"name":"标签名","emoji":"一个表情","blurb":"≤30字标签注解"}}`,
      },
      {
        role: "user",
        content: `请根据前半段回答生成前 3 个场景（年度关键词参考：${answers[5] || "微光"}）：\n${numbered}`,
      },
    ];
  }

  const slice = answers.slice(3);
  const numbered = slice
    .map(
      (a, i) =>
        `${i + 4}. 问：${INTERVIEW_QUESTIONS[i + 3] ?? "补充"}\n   答：${a || "（略）"}`
    )
    .join("\n");
  return [
    {
      role: "system",
      content: `你是「周年拾光册」的叙事编辑，负责写相册的【后 3 个场景】（7~12月，承接陪伴、成长与年度总结）。全程第二人称"你"，每段 text ≤60字，写具体瞬间。只输出纯 JSON：
{"scenes":[{"month":"7~12月","title":"≤10字","text":"≤60字"}],"curve":[3个1~10数字]}`,
    },
    {
      role: "user",
      content: `请根据后半段回答生成后 3 个场景：\n${numbered}`,
    },
  ];
}

function parseScenesAndCurve(
  obj: Record<string, unknown>,
  maxCount = 7
): { scenes: Scene[]; curve: number[] } {
  const scenes: Scene[] = Array.isArray(obj.scenes)
    ? obj.scenes
        .slice(0, maxCount)
        .map((s: Record<string, unknown>) => ({
          month: String(s.month ?? ""),
          title: String(s.title ?? ""),
          text: String(s.text ?? ""),
        }))
        .filter((s: Scene) => s.text)
    : [];
  const curve: number[] = Array.isArray(obj.curve)
    ? scenes.map((_, i) => {
        const n = Number((obj.curve as unknown[])[i]);
        return Number.isFinite(n) ? Math.max(1, Math.min(10, n)) : 5;
      })
    : scenes.map(() => 5);
  return { scenes, curve };
}

function parseAlbum(raw: string): AlbumContent | null {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const obj = JSON.parse(m[0]) as Record<string, unknown>;
    const { scenes, curve } = parseScenesAndCurve(obj);
    const tag = obj.tag as Record<string, unknown> | undefined;
    if (scenes.length < 3 || !tag?.name) return null;
    return {
      title: String(obj.title ?? "我的周年拾光册").slice(0, 16),
      subtitle: String(obj.subtitle ?? "").slice(0, 24),
      scenes,
      curve,
      tag: {
        name: String(tag.name),
        emoji: String(tag.emoji ?? "✨").slice(0, 4),
        blurb: String(tag.blurb ?? "").slice(0, 40),
      },
    };
  } catch {
    return null;
  }
}

function parseHalfScenes(raw: string): { scenes: Scene[]; curve: number[] } | null {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const obj = JSON.parse(m[0]) as Record<string, unknown>;
    const parsed = parseScenesAndCurve(obj, 4);
    return parsed.scenes.length >= 2 ? parsed : null;
  } catch {
    return null;
  }
}

export async function generateAlbum(
  answers: string[]
): Promise<{ content: AlbumContent; source: "glm" | "mock" }> {
  const keys = getGlmKeys();

  // 双 Key 并发拆任务：Key 1 写前 3 场景+标题标签，Key 2 写后 3 场景
  if (keys.length >= 2 && answers.length >= 4) {
    try {
      const [resA, resB] = await Promise.allSettled([
        glmChat(buildHalfMessages(answers, "first"), 20000, 0, 800),
        glmChat(buildHalfMessages(answers, "second"), 20000, 1, 700),
      ]);
      const partA =
        resA.status === "fulfilled" && resA.value ? parseAlbum(resA.value) : null;
      const partB =
        resB.status === "fulfilled" && resB.value
          ? parseHalfScenes(resB.value)
          : null;

      if (partA && partB) {
        return {
          content: {
            ...partA,
            scenes: [...partA.scenes, ...partB.scenes],
            curve: [...partA.curve, ...partB.curve],
          },
          source: "glm",
        };
      }
      if (partA) {
        return { content: partA, source: "glm" };
      }
    } catch (err) {
      console.warn("双 Key 并发生成相册失败，回退单路/演示:", err);
    }
  }

  try {
    const raw = await glmChat(buildMessages(answers), 25000, 0, 1200);
    if (raw) {
      const parsed = parseAlbum(raw);
      if (parsed) return { content: parsed, source: "glm" };
    }
  } catch (err) {
    console.warn("GLM 长卷生成超时或失败，回退演示样例:", err);
  }
  return { content: MOCK_ALBUM, source: "mock" };
}
