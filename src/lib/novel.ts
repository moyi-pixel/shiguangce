import { glmChat } from "@/lib/glm";
import { AlbumContent } from "@/lib/questions";

export interface NovelChapter {
  title: string;
  text: string;
}

export interface NovelContent {
  title: string;
  hook: string;
  chapters: NovelChapter[];
}

/** 无 GLM key 时的预置小说（与 MOCK_ALBUM 场景呼应，演示永不空屏） */
export const MOCK_NOVEL: NovelContent = {
  title: "把日子过成烟火",
  hook: "一个普通人的一年，藏在五盏亮到深夜的灯里。",
  chapters: [
    {
      title: "开年那顿火锅",
      text: "你后来总想起一月那顿火锅。红汤翻滚，朋友把最后一筷子毛肚让给你，说新的一年要好起来。你笑着应下，没告诉任何人，你刚在心里把一个不敢说出口的目标，又默念了一遍。锅还在响，你的故事，才刚开锅。",
    },
    {
      title: "陌生城市的清晨",
      text: "三月的你拖着行李箱，站在一座完全陌生的城市里。酒店窗帘漏进一条光，你对着镜子把今天的开场白练了三遍。出差第一晚你失眠了，但天亮时你忽然明白：原来你比想象中，更能一个人扛事。",
    },
    {
      title: "凌晨两点的灯",
      text: "上线前夜，办公室只剩你那盏灯还亮着。凌晨两点，进度条走到百分百，你靠在椅背上，听见自己的心跳。第二天太阳照常升起——没人知道这座城市的某个角落，昨夜有人悄悄把一块巨石，推上了山顶。",
    },
    {
      title: "桂花开的那天",
      text: "九月下班回家，你在楼道里闻到桂花香。就是那么一瞬间，这一年所有的狼狈、硬撑和深夜里的自我怀疑，忽然都被这股香气原谅了。你站在花树下给家里打了个电话，只说了句：“最近挺好的。”",
    },
    {
      title: "学会说不的人",
      text: "十一月，你第一次说出了那个字：不。世界没有崩塌，你只是站在原地，听见心里咔哒一声——像一扇锁了很久的门，开了。你知道明年的故事会更难，但你已经不是今年一月的那个你了。",
    },
  ],
};

const NOVEL_SYSTEM_PROMPT = `你是「周年拾光册」的签约网文作者，负责把用户一年的真实经历，写成一篇以用户为主角的短篇网文。规则：
- 全程用第二人称"你"称呼主角（主角就是用户本人）
- 网文腔：短句、有画面、有钩子，温柔热血不狗血；每章结尾留一个小悬念，最后一章以金句收束
- 每章 text ≤180字
- 用户素材中的敏感、负面经历改写成安全温暖的叙事，不出现真实人名、地名、公司名
- 只输出 JSON，不要输出任何解释或代码块标记

JSON 格式：
{"title":"≤12字书名，有网文感","hook":"≤40字一句话简介","chapters":[{"title":"≤10字","text":"≤180字"}]}
chapters 写 4~6 章，按拾光册场景顺序推进，书名和简介要让人想点开第一章。`;

function buildNovelMessages(album: AlbumContent) {
  const material = album.scenes
    .map((s, i) => `${i + 1}. ${s.month}《${s.title}》：${s.text}`)
    .join("\n");
  return [
    { role: "system", content: NOVEL_SYSTEM_PROMPT },
    {
      role: "user",
      content: `用户的拾光册《${album.title}》（人格标签：${album.tag.name} ${album.tag.emoji}），章节素材：\n${material}\n\n请以这些素材为骨架，写这篇短篇网文。`,
    },
  ];
}

function parseNovel(raw: string): NovelContent | null {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const obj = JSON.parse(m[0]);
    const chapters: NovelChapter[] = Array.isArray(obj.chapters)
      ? obj.chapters
          .slice(0, 8)
          .map((c: Record<string, unknown>) => ({
            title: String(c.title ?? "").slice(0, 16),
            text: String(c.text ?? ""),
          }))
          .filter((c: NovelChapter) => c.text)
      : [];
    if (chapters.length < 3) return null;
    return {
      title: String(obj.title ?? "你的一年").slice(0, 16),
      hook: String(obj.hook ?? "").slice(0, 48),
      chapters,
    };
  } catch {
    return null;
  }
}

export async function generateNovel(
  album: AlbumContent
): Promise<{ novel: NovelContent; source: "glm" | "mock" }> {
  const raw = await glmChat(buildNovelMessages(album));
  if (raw) {
    const parsed = parseNovel(raw);
    if (parsed) return { novel: parsed, source: "glm" };
  }
  return { novel: MOCK_NOVEL, source: "mock" };
}
