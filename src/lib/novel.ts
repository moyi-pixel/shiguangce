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

/** 无 GLM key 时的预置小说（黄金三章体量：每章约 700-800 字，前两章完整铺垫与钩子） */
export const MOCK_NOVEL: NovelContent = {
  v: 3,
  title: "把日子过成滚烫的诗",
  hook: "如果你以为这一年只是平凡的重复，那大概是因为你还没从第三人称回望过自己。",
  chapters: [
    {
      title: "第一章 · 红汤里的秘密约定",
      text: "玻璃窗上蒙着一层厚厚的水雾，指尖划过去，能看见外头一月里最冷的街灯，一盏接一盏在寒风里发着昏黄的光。火锅里的红汤正翻滚着，辣油在灯下亮得发红，把对面那张熟稔的脸映得暖融融的。朋友把最后一筷子毛肚夹进你碗里，举起玻璃杯碰了一下杯沿，语气里带着半真半假的试探：“今年总该轮到我们顺一点了吧？别像去年那样，年底一复盘，光剩下一堆没兑现的截图。”\n\n你笑着点了点头，热气扑在脸上，顺手把那句没说出口的念头咽回了肚子里。只有你自己知道，包里那台合上的笔记本电脑里，还躺着一份改了七遍却迟迟不敢发出去的方案。那时候你其实心里一点底都没有——新项目的节奏能不能扛住、远方那趟没人陪的出差会遇到什么、甚至连下个月的房租和生活费要怎么平衡，都还是一个个悬在半空中的问号。\n\n“怎么不说话，被辣到了？”朋友挑了挑眉，把冰镇饮料推到你手边。你摇摇头，夹起那块毛肚放进嘴里，滚烫的辣意一路烧到胃里，反倒把心口那点犹豫烧散了大半。走出火锅店时，夜风像刀子一样刮在脸上，你们在地铁口挥手道别，你把围巾往上拉了拉，遮住半张脸，低头看了一眼手机备忘录里空荡荡的年度计划。\n\n地铁进站的轰鸣声由远及近，车门打开的那一秒，你在心底悄悄跟自己击了个掌：不管今年前面是什么路，至少今天晚上，你决定不再退半步。只是你当时还不知道，仅仅两个月后的一通凌晨来电，就会把你彻底推上一场毫无退路的硬仗。",
    },
    {
      title: "第二章 · 陌生城市的三十六楼",
      text: "真正的考验来得比预想更早。三月的第二个周一，你拖着一只轮子有点卡顿的登机箱，站在了一座完全陌生的南方城市街头。空气里带着潮湿的樟树味，跟你生活惯了的地方截然不同。入住酒店时已经是深夜十一点，三十六楼的房间安静得能听见空调出风口细微的嗡鸣。你把西装外套挂进衣柜，站在落地窗前看着底下陌生的车流，忽然产生了一瞬间的恍惚——如果明天搞砸了，这里没有一个能立刻赶来替你兜底的人。\n\n那天晚上你几乎没怎么睡着，凌晨四点半就睁开了眼。窗帘缝里漏进一条灰白的光，手机屏幕恰在此时亮了一下，弹窗跳出一条临时通知：原定十点的对接会提前到八点半，而且对方临时加了一位以挑剔著称的技术负责人。\n\n换作半年前，你大概会慌得把演讲稿翻来覆去背到卡壳，甚至在电梯里就开始手心冒汗。但那天你盯着天花板看了三秒，掀开被子走进浴室，用冷水狠狠拍了拍脸。镜子里的自己眼下有一圈淡淡的青黑，眼神却意外地很稳。你把开场白和三套备用数据在心里顺了两遍，拎起电脑包推门走进了清晨七点半的电梯。\n\n会议室里的空气比想象中更冷。对方刚翻开第二页资料就直接打断了你：“这套方案的成本账不对，你们是不是根本没算过落地之后的维护开销？”一屋子人的目光刷地落到你身上。你的心跳漏了半拍，手指在桌下轻轻捏紧，却在开口时稳住了声线：“算过，在附件第三页，我们做了三组不同并发量下的压测对比。”接下来的四十分钟里，你一页一页把拆解好的数据和备选路径摆在桌面上，原本皱着眉头的负责人慢慢停下了转笔的手。\n\n走出写字楼时，午后的阳光正烈，晃得人几乎睁不开眼。手机在兜里震动起来，屏幕上是留守在总部的同事发来的消息：“刚刚甲方对接人私信我，说你今天特别稳。不过——刚才系统后台突然报了一个奇怪的异常，你赶紧看一眼！”你停在路边树荫下点开链接，笑容瞬间僵在脸上。",
    },
    {
      title: "第三章 · 凌晨两点与楼道桂花",
      text: "那个后台异常比所有人预想的都棘手。回到城市后的整整三个月里，你的时间被切成了无数个零碎的片段：上午在工位上对着报错日志一行行排查，下午拉着各方对齐进度，晚上等大家都走光了，再留下来把核心模块重写一遍。最累的那天晚上，整栋写字楼三十几层只剩你头顶那两盏日光灯还亮着。\n\n凌晨一点五十八分，最后一个测试用例终于跑绿，进度条稳稳停在百分百。你靠在人体工学椅上，没有欢呼，也没有发朋友圈，只是盯着屏幕上那行绿色的小字看了很久，直到听见自己长舒了一口气。那天打车回家时，司机师傅从后视镜里看了你一眼，递过来一颗薄荷糖：“小伙子，这个点下班，项目成了吧？”你接过糖剥开，点点头笑了：“成了。”\n\n人好像总是在最绷紧的时候，被一件极小的事突然接住。九月的一个傍晚，你拎着电脑包走进老旧的单元楼，刚推开防盗门，一阵晚风裹着楼下那棵老桂花树的香气扑了满怀。你在二楼楼梯拐角站了足足两分钟，掏出手机给家里拨了通电话。电话那头问你最近忙不忙、吃得好不好，你看着窗外亮起来的万家灯火，轻声回了一句：“挺好的，忙完这阵就回去。”挂掉电话那一刻，这一年所有的狼狈和自我怀疑，好像都被那阵风轻轻抚平了。",
    },
    {
      title: "第四章 · 推开那扇门之后",
      text: "真正让你意识到自己变了的，是十一月一个再普通不过的周三下午。办公室里空调开得有点低，那个向来习惯把额外杂活往你这边推的前辈又端着水杯走了过来，笑眯眯地把一叠打印材料放在你桌角：“小周啊，这周我手头有点紧，这部分统计你顺手帮我做了吧，明天一早要。”\n\n放在年初，你多半会咬咬牙答应下来，哪怕自己晚上又要加班到十点。可那天，你合上笔记本电脑，抬头看着他，语气既不冲也不躲，清晰又平静地说了一句：“抱歉，这个我接不了，我手头的核心交付得先保质完成。”\n\n空气安静了三秒，你甚至做好了面对一场尴尬争执的准备。可对方只是愣了一下，干笑了两声说了句“行，那我另想办法”，拿起材料转身走了。原来世界并没有因为你的一次拒绝而塌下来，反而是你心里那扇关了很久的门，咔哒一声推开了。\n\n十二月的第一场冷空气南下时，你把这一年的笔记本从头到尾翻了一遍。那些一月里不敢大声念出来的愿望，三月里在陌生城市攥紧的拳头，六月里凌晨两点的微光，九月楼道里的桂花香，全都在纸页上连成了一条发亮的线。你没成为什么惊天动地的传奇人物，却实实在在地把自己重新养了一遍——明年的风再大，你也能稳稳接住。",
    },
  ],
};

const NOVEL_SYSTEM_PROMPT = `你是「周年拾光册」的签约金牌网文作者，擅长把普通人的真实年度片段写成长篇质感、极具代入感的第二人称（"你"）连载小说。
严格要求：
1. 第一阶段先写**前两章完整正文**（每章 650~800 字，用 \\n\\n 分成 4~5 个自然段），外加第 3、4 章的悬念章节标题（第 3、4 章 text 留空字符串 "" 即可，保证响应极快）。
2. 禁止按月份或拾光册图片顺序干巴巴地复述！要把用户的经历重组为有铺垫、有环境氛围、有真实对话、有心理拉扯的完整小说剧情；第二章结尾必须留一个强烈的剧情转折钩子。
3. 章节标题要像真正的连载小说章名，禁止照抄原拾光册的标题。
4. 敏感或负面经历改写成安全温暖的成长叙事，不出现真实人名、地名、公司名。
5. 只输出纯 JSON，不要任何解释或代码块标记：
{"title":"≤14字书名","hook":"≤45字一句话导语","chapters":[{"title":"第一章标题","text":"650~800字正文"},{"title":"第二章标题","text":"650~800字正文"},{"title":"第三章标题","text":""},{"title":"第四章标题","text":""}]}`;

function buildNovelMessages(album: AlbumContent) {
  const material = album.scenes
    .map((s, i) => `${i + 1}. ${s.month}《${s.title}》：${s.text}`)
    .join("\n");
  return [
    { role: "system", content: NOVEL_SYSTEM_PROMPT },
    {
      role: "user",
      content: `用户的年度主题《${album.title}》（年度人格：${album.tag.name} ${album.tag.emoji}，${album.tag.blurb}），经历素材：\n${material}\n\n请严格按黄金三章节奏创作成 4~5 章第二人称小说（每章 700~900 字，第二章结尾留强钩子）。`,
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
          .filter((c: NovelChapter) => c.title)
      : [];
    if (chapters.filter((c) => c.text.length > 50).length < 2) return null;
    return {
      v: 3,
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
  try {
    const raw = await glmChat(buildNovelMessages(album), 35000);
    if (raw) {
      const parsed = parseNovel(raw);
      if (parsed) return { novel: parsed, source: "glm" };
    }
  } catch (err) {
    console.warn("GLM 小说生成超时或失败，回退预置小说:", err);
  }
  return { novel: MOCK_NOVEL, source: "mock" };
}

/** 已付费用户读取第 3~4 章时，若正文尚未生成则按前两章剧情续写 */
export async function completeNovelRest(
  album: AlbumContent,
  novel: NovelContent
): Promise<NovelContent> {
  const missing = novel.chapters
    .map((c, i) => ({ c, i }))
    .filter(({ c, i }) => i >= 2 && !c.text);
  if (missing.length === 0) return novel;

  const prevSummary = novel.chapters
    .slice(0, 2)
    .map((c) => `【${c.title}】\n${c.text.slice(0, 350)}...`)
    .join("\n\n");
  const targets = missing.map(({ c }) => `《${c.title}》`).join("、");

  try {
    const raw = await glmChat(
      [
        {
          role: "system",
          content:
            '你是第二人称（"你"）小说作者，请承接前两章剧情续写剩余章节，每章 600~800 字（含\\n\\n分段），温暖有力收束。只输出纯 JSON：{"chapters":[{"title":"章名","text":"正文"}]}',
        },
        {
          role: "user",
          content: `书名《${novel.title}》，年度主题《${album.title}》。前两章梗概：\n${prevSummary}\n\n请续写以下章节：${targets}`,
        },
      ],
      25000
    );
    if (raw) {
      const m = raw.match(/\{[\s\S]*\}/);
      if (m) {
        const obj = JSON.parse(m[0]) as { chapters?: NovelChapter[] };
        if (Array.isArray(obj.chapters)) {
          const filled = [...novel.chapters];
          missing.forEach(({ i }, idx) => {
            const gen = obj.chapters?.[idx];
            if (gen?.text) {
              filled[i] = {
                title: filled[i].title || String(gen.title ?? ""),
                text: String(gen.text),
              };
            }
          });
          return { ...novel, chapters: filled };
        }
      }
    }
  } catch (err) {
    console.warn("续写后续章节失败，使用兜底章节:", err);
  }

  // 兜底补全，保证已付费用户永远有完整正文可读
  const filled = novel.chapters.map((c, i) =>
    c.text ? c : { ...c, text: MOCK_NOVEL.chapters[i]?.text ?? MOCK_NOVEL.chapters[2].text }
  );
  return { ...novel, chapters: filled };
}
