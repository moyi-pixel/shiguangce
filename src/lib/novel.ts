import { glmChat } from "@/lib/glm";
import { AlbumContent } from "@/lib/questions";

export interface NovelChapter {
  title: string;
  text: string;
}

export interface NovelContent {
  v?: number;
  title: string;
  hook: string;
  chapters: NovelChapter[];
}

/** 无 GLM key 时的预置小说（独立剧情向连载，不与长卷图注重复） */
export const MOCK_NOVEL: NovelContent = {
  v: 2,
  title: "把日子过成滚烫的诗",
  hook: "如果你以为这一年只是平凡的重复，那大概是因为你还没从第三人称回望过自己。",
  chapters: [
    {
      title: "第一章 · 红汤里的秘密约定",
      text: "玻璃窗上蒙着一层厚厚的水雾，外头是这座城市一月里最冷的夜。对面的人把最后一筷子毛肚夹进你碗里，碰了碰杯沿：“今年总该轮到我们顺一点了吧？”\n\n你笑着点了点头，热气扑在脸上，顺手把那句没说出口的念头咽回了肚子里。那时候你其实心里一点底都没有——新项目的方案还躺在草稿箱里，远方那趟没人陪的出差也已经排上了日程。可筷子落下去的那一秒，你还是在心底悄悄跟自己击了个掌：不管怎样，今年不再退半步。",
    },
    {
      title: "第二章 · 陌生城市的三十六楼",
      text: "真正的考验来得比预想更早。三月的某个清晨，你在一家陌生的酒店醒来，窗帘缝里漏进一条灰白的光。手机屏幕上弹出一条会议改期的通知，比原定时间提前了整整两小时。\n\n换作半年前，你大概会慌得把演讲稿翻来覆去背到卡壳；但那天你只是洗了把冷水脸，对着镜子把开场白顺了一遍，推门走进电梯。后来的三个月里，你在不同的会议室、高铁车厢和凌晨两点的工位间来回切换。最累的那晚，整层楼只剩你屏幕还亮着，进度条走到百分之百时，你忽然听见自己长舒了一口气——原来你比自己以为的，更能扛事。",
    },
    {
      title: "第三章 · 楼梯间里的那阵风",
      text: "人好像总是在最绷紧的时候，被一件极小的事突然接住。九月的一个傍晚，你加完班拎着电脑包走进老旧的单元楼，刚推开防盗门，一阵风裹着楼下桂花树的香气撞了满怀。\n\n你在楼梯拐角站了足足两分钟。没有发朋友圈，也没有立刻上楼，只是掏出手机给家里拨了通电话。电话那头问你最近忙不忙、吃得好不好，你看着窗外亮起来的万家灯火，轻声回了一句：“挺好的，忙完这阵就回去。”挂掉电话那一刻，这一年所有的狼狈和自我怀疑，好像都被那阵风轻轻抚平了。",
    },
    {
      title: "第四章 · 推开那扇门之后",
      text: "转机发生在十一月一个再普通不过的周三下午。当那个习惯性把额外工作推给你的前辈再次开口时，你合上笔记本，抬头看着他，清晰又平静地说了一句：“抱歉，这个我接不了，我手头的事得先保质完成。”\n\n空气安静了三秒，你做好了面对一场争执的准备。可对方只是愣了一下，说了声“行，那我另想办法”，转身走了。原来世界并没有因为你的一次拒绝而塌下来，反而是你心里那扇关了很久的门，咔哒一声推开了。回望这一整年，你没成为什么传奇人物，却实实在在地把自己重新养了一遍——明年的风再大，你也能稳稳接住。",
    },
  ],
};

const NOVEL_SYSTEM_PROMPT = `你是「周年拾光册」的签约小说作者，负责把用户一年的经历，重新构思成一篇以用户为主角的第二人称（"你"）短篇连载小说。
严格要求：
1. 不要按月份或拾光册图片顺序逐条复述！要把用户的经历打散重组为有起因、冲突、转折、余韵的完整剧情故事。
2. 全程使用第二人称"你"，多写具体动作、环境细节、心理活动和真实对话，不要写成像照片说明或年度总结。
3. 章节标题起得像小说章节名（如《第一章 · 凌晨两点的灯》），不要照抄原拾光册的章节标题。
4. 共写 4~5 章，每章 text 300~500 字，分段（用 \\n\\n 分段）排版；前两章结尾留剧情钩子，最后一章温柔有力收束。
5. 敏感或负面经历改写成安全温暖的成长叙事，不出现真实人名、地名、公司名。
6. 只输出纯 JSON，不要任何解释或代码块标记：
{"title":"≤14字书名","hook":"≤45字一句话导语","chapters":[{"title":"章名","text":"正文（含\\n\\n分段）"}]}`;

function buildNovelMessages(album: AlbumContent) {
  const material = album.scenes
    .map((s, i) => `${i + 1}. ${s.month}《${s.title}》：${s.text}`)
    .join("\n");
  return [
    { role: "system", content: NOVEL_SYSTEM_PROMPT },
    {
      role: "user",
      content: `用户的年度主题《${album.title}》（年度人格：${album.tag.name} ${album.tag.emoji}，${album.tag.blurb}），经历素材：\n${material}\n\n请基于这些真实细节重新创作成一篇 4~5 章的第二人称短篇小说。`,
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
            title: String(c.title ?? "").slice(0, 24),
            text: String(c.text ?? ""),
          }))
          .filter((c: NovelChapter) => c.text)
      : [];
    if (chapters.length < 3) return null;
    return {
      v: 2,
      title: String(obj.title ?? "你的一年").slice(0, 20),
      hook: String(obj.hook ?? "").slice(0, 60),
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
