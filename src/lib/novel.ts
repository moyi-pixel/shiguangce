import { glmChat, glmChatStream, hasParallelAiCapacity } from "@/lib/glm";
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

/** 无 GLM key 时的预置小说（与示例主角林晚·27岁杭州插画师完全同步） */
export const MOCK_NOVEL: NovelContent = {
  v: 3,
  title: "画室灯火与西湖晚风",
  hook: "二十七岁这一年，林晚在杭州五常六楼的画室里，把三十张废稿画成了书店架上的第一本绘本。",
  chapters: [
    {
      title: "第一章 · 南星老灶的草稿本约定",
      text: "一月十九日的杭州已经冻得像块湿冷的青砖，河坊街「南星老灶」的玻璃门上却挂着一层厚厚的水雾。铜锅里的菌菇鸡汤正翻着白沫，把你对面那张熟悉得不能再熟悉的脸蒸得发红。发小陈屿把最后一只桂花米酒小瓷杯推到你手边，语气里带着半真半假的催促：“林晚，你从辞掉外包公司算起都快半年了，今年总得拿出一本印着自己名字的绘本吧？别到时候年底一聚，又只剩电脑文件夹里几百张没上色的线稿。”\n\n你握着温热的瓷杯笑了笑，顺手把背包里那本边角磨毛的牛皮纸草稿本抽出来，压在桌角。只有你自己知道，书包最里层还躺着三十张被你划掉重画的草稿——第一本原创绘本《夏夜风筝》的故事梗概改了七遍，到现在连一个肯见你的出版社编辑都还没约到。五常租住的那间六楼小画室下个月就要续租，画材和房租像两只悬在头顶的闹钟，每晚一过十二点就嘀嗒作响。\n\n“发什么呆呢，再不吃笋片都要煮化了。”陈屿夹了一筷子冬笋放进你碗里。你回过神，从大衣口袋里摸出一支黑色针管笔，翻开草稿本最后一页空白，认真写下一行字：今年秋天之前，把第一本个人绘本送进书店。写完后你抬头望向陈屿，他举起瓷杯碰了一下你的杯沿：“行，这顿我记账上，书印出来那天再找你讨利息。”\n\n走出「南星老灶」时，河坊街的红灯笼在冷风里轻轻晃着。你把围巾拉高遮住下巴，沿着定安路地铁口一路走下去。你当时还不知道，不到两个月后的一趟雨夜高铁，会用一句毫不留情的否定，把你写下的这行誓言彻底打碎重来。",
    },
    {
      title: "第二章 · G7506次返程车厢",
      text: "三月十四日的江南梅雨来得又急又冷。早上七点十分，你背着装满画稿的黑色硬壳画筒，在杭州东站登上了开往上海虹桥的 G7506 次高铁。窗外一片灰蒙蒙的雨雾，田埂和低矮的工厂房一闪而过，你把《夏夜风筝》的打印小样放在膝盖上，指尖一遍遍摩挲着自己熬了三个礼拜才调出来的青灰色夜空。\n\n上午十点半，上海巨鹿路一栋老洋房改造的出版社会议室里，资深编辑周敏只花了十二分钟就翻完了你的整套样稿。她摘下细框眼镜，在第三十二页和第三十三页之间敲了敲指节，声音平静得近乎冷酷：“林晚，你的单幅水彩氛围很好，但整本书的分镜太散了。主角小女孩为什么一定要在七月去放风筝？情绪断在了中间，读者翻到一半就会走神。这套分镜要是不拆开重推，我们过不了选题会。”\n\n从洋房楼梯走出来时，雨刚好落进衣领里。你没有打车，一路沿着长乐路走到地铁站，喉咙里像是堵了一团湿棉花。下午四点零五分，你独自坐进返程的 G7506 次二等座靠窗位，车厢里只有邻座大叔轻微的鼾声。你深吸一口气，从画筒里抽出一叠空白的 A4 分镜纸，用铅笔把原本的六十四页一格格打叉、剪开、重新编号。\n\n列车穿过嘉兴南站时，天色已经暗下来，车窗倒映出你微微发红的眼眶，却意外地没有半点退缩。你把第二十二页原本多余的独白整段划掉，改成两跨页只有风声与芦苇的留白。就在列车广播响起“杭州东站即将到达”的那一刻，你的手机在桌板上震动起来——屏幕上跳出一条来自余杭五常合租群的消息，附带一张让你瞬间停下笔的照片。",
    },
    {
      title: "第三章 · 五常门把手上的小米粥",
      text: "从上海回来后的整整两个月，你几乎把自己锁进了余杭五常六楼的画室。为了赶在夏季书展前把重改的分镜全部上色定稿，你把闹钟拆成两段：白天修改线稿与色彩小样，夜里十点之后最安静，专门用来铺水彩底色。五月二十二日凌晨四点，窗外刚泛起一点青白，你端起冷掉的挂耳咖啡刚喝了一口，胃里突然像被人攥紧一样剧痛，最后直接去社区医院挂了两瓶吊水。\n\n傍晚拎着药袋爬上六楼时，走廊声控灯刚好暗下去，脚软得差点踩空。可当你掏出钥匙准备拧开门锁，却看见门把手上稳稳挂着一只洗得干干净净的帆布袋，里面是一个温热的玻璃保温桶，桶盖下压着一张超市小票背面写的歪扭字条：“小林姑娘，看你昨天半夜出去挂水，锅里熬的黄小米粥，趁热喝一碗再睡。——602阿婆。”\n\n那晚你坐在画桌前，对着亮着暖黄小台灯的窗台，一口一口把整碗还带着红枣甜香的小米粥喝完。窗外五常湿地的蛙声隐隐约约传上来，你在手机备忘录里写下一句话：“原来在异乡被接住，真的只要一碗粥的温度。”休息了一整晚后，你反而找回了最松弛的笔触——七月十八日傍晚在西湖茅家埠的木栈道上，出版社寄来的《夏夜风筝》第一批精装样书终于拆开，你把带着油墨香的封面拍给舟山老家的妈妈，她在语音里笑着连喊了三声“我们晚晚真棒”。",
    },
    {
      title: "第四章 · 白马湖的一颗橘子糖",
      text: "真正让这一年完成闭环的，是秋天和初冬的两件小事。九月二十八日，滨江白马湖独立书展 B12 展位遇上罕见的大暴雨，铁皮棚顶被砸得咚咚响，你和陈屿手忙脚乱地用塑料布护住展台上的画册。就在雨水顺着展桌边角滴落时，一个扎着高马尾、背着帆布书包的小姑娘蹲在桌前，小心翼翼地把《夏夜风筝》从头到尾翻了三遍，还指着茅家埠那页轻声问你：“姐姐，这里的小船是不是也在等风来？”她买走一本后，临走时从口袋里掏出一颗橘子糖放在你手心。那一刻你忽然觉得，上半年所有的返工和失眠都值了。\n\n十一月九日下午，五常画室的微信群里弹出一条消息：一家合作过两次的商业甲方临时要求在原合同外“顺便免费加画八张双十一表情包”，语气理所当然。放在年初那个连房租都要精打细算的夜晚，你多半会咬咬牙熬个夜答应下来；可那天，你抬头看了眼书架上立着的《夏夜风筝》，打开电脑把标准商用增补报价单截屏发进群里，平静地敲了一句：“超出原合同范围的部分需要单独签补充单并排期哦。”\n\n消息发出去后群里安静了五分钟，对方很快回了一句“好的，我内部申请一下预算”。你合上电脑，关掉画室的落地灯，下楼到巷口点了一碗热气腾腾的片儿川，走出店门时晚风吹过五常的银杏树，二十七岁这一年的所有委屈与胆怯，全在汤面的热气里轻轻散开了。",
    },
  ],
};

const NOVEL_SYSTEM_PROMPT = `你是「周年拾光册」的签约金牌网文作者，擅长把普通人的真实年度片段写成长篇质感、极具代入感的第二人称（"你"）连载小说。
严格要求：
1. 第一阶段先写前两章完整正文（每章 450~600 字，用 \\n\\n 分成 3~4 个自然段），外加第 3、4 章的真实章名（text 留空 ""）。
2. 禁止按月份或拾光册图片顺序干巴巴地复述！第二章结尾必须留一个剧情转折钩子。
3. 必须为每一章起具体的诗意章名（如“第三章 · 寒夜后的第一缕光”），严禁原样输出“第一章标题”“第二章标题”“第三章悬念标题”“第四章悬念标题”等占位字样！
4. 敏感或负面经历改写成安全温暖的成长叙事，不出现真实人名、地名、公司名。
5. 只输出纯 JSON，不要任何解释或代码块标记：
{"title":"书名","hook":"一句话导语","chapters":[{"title":"第一章 · 具体章名","text":"正文"},{"title":"第二章 · 具体章名","text":"正文"},{"title":"第三章 · 具体章名","text":""},{"title":"第四章 · 具体章名","text":""}]}`;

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

/** 清洗模型可能原样照抄的占位符章名 */
function sanitizeChapterTitle(
  rawTitle: string | undefined,
  chapterIdx: number,
  album?: AlbumContent
): string {
  const t = (rawTitle ?? "").replace(/^第[一二三四五六七八九十\d]+章(?:悬念)?标题[：:\s·-]*/, "").trim();
  const isPlaceholder =
    !t ||
    /悬念标题|章节标题|第[一二三四\d]+章标题|具体章名/.test(t);
  if (!isPlaceholder) return t.slice(0, 24);

  const sceneTitle = album?.scenes[chapterIdx]?.title || album?.scenes[chapterIdx % Math.max(1, album.scenes.length)]?.title;
  const cnNums = ["一", "二", "三", "四", "五", "六"];
  const prefix = `第${cnNums[chapterIdx] ?? chapterIdx + 1}章`;
  if (sceneTitle) return `${prefix} · ${sceneTitle}`.slice(0, 24);
  const defaults = [
    "第一章 · 故事的起点",
    "第二章 · 风雨中的转折",
    "第三章 · 夜色之后的微光",
    "第四章 · 写给明年的序曲",
  ];
  return defaults[chapterIdx] ?? `${prefix} · 未完待续`;
}

function parseNovel(raw: string, album?: AlbumContent): NovelContent | null {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const obj = JSON.parse(m[0]);
    const chapters: NovelChapter[] = Array.isArray(obj.chapters)
      ? obj.chapters
          .slice(0, 8)
          .map((c: Record<string, unknown>, idx: number) => ({
            title: sanitizeChapterTitle(String(c.title ?? ""), idx, album),
            text: String(c.text ?? ""),
          }))
          .filter((c: NovelChapter) => c.title)
      : [];
    if (chapters.filter((c) => c.text.length > 50).length < 2) return null;
    while (chapters.length < 4) {
      chapters.push({
        title: sanitizeChapterTitle("", chapters.length, album),
        text: "",
      });
    }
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

/** 从尚未闭合的流式 JSON 字符串中提取已生成的书名、导语与章节正文 */
export function extractPartialNovel(raw: string): NovelContent | null {
  const start = raw.indexOf("{");
  if (start === -1) return null;
  const s = raw.slice(start);

  const readJsonStringAt = (quoteIdx: number): { value: string; end: number } => {
    let out = "";
    let i = quoteIdx + 1;
    while (i < s.length) {
      const ch = s[i];
      if (ch === "\\") {
        if (i + 1 >= s.length) break;
        const next = s[i + 1];
        if (next === "n") out += "\n";
        else if (next === "r") out += "\r";
        else if (next === "t") out += "\t";
        else out += next;
        i += 2;
      } else if (ch === '"') {
        return { value: out, end: i + 1 };
      } else {
        out += ch;
        i += 1;
      }
    }
    return { value: out, end: s.length };
  };

  const extractTopField = (key: string): string => {
    const re = new RegExp(`"${key}"\\s*:\\s*"`);
    const m = re.exec(s);
    if (!m) return "";
    return readJsonStringAt(m.index + m[0].length - 1).value;
  };

  const title = extractTopField("title").slice(0, 20);
  const hook = extractTopField("hook").slice(0, 60);

  const chapters: NovelChapter[] = [];
  const chMatch = /"chapters"\s*:\s*\[/.exec(s);
  if (chMatch) {
    let pos = chMatch.index + chMatch[0].length;
    while (pos < s.length && chapters.length < 8) {
      const objStart = s.indexOf("{", pos);
      if (objStart === -1) break;
      let curTitle = "";
      let curText = "";
      const slice = s.slice(objStart);
      const tMatch = /"title"\s*:\s*"/.exec(slice);
      if (tMatch) {
        const res = readJsonStringAt(objStart + tMatch.index + tMatch[0].length - 1);
        curTitle = res.value.slice(0, 24);
        pos = res.end;
      } else {
        break;
      }
      const xMatch = /"text"\s*:\s*"/.exec(s.slice(pos));
      if (xMatch) {
        const res = readJsonStringAt(pos + xMatch.index + xMatch[0].length - 1);
        curText = res.value;
        pos = res.end;
      }
      if (curTitle || curText) {
        chapters.push({ title: curTitle || `第${chapters.length + 1}章`, text: curText });
      }
      const nextBrace = s.indexOf("}", pos);
      if (nextBrace === -1) break;
      pos = nextBrace + 1;
    }
  }

  if (!title && !hook && chapters.length === 0) return null;
  return {
    v: 3,
    title: title || "你的一年",
    hook,
    chapters,
  };
}

function buildChapter1Messages(album: AlbumContent) {
  const half = Math.max(2, Math.ceil(album.scenes.length / 2));
  const material = album.scenes
    .slice(0, half)
    .map((s, i) => `${i + 1}. ${s.month}《${s.title}》：${s.text}`)
    .join("\n");
  return [
    {
      role: "system",
      content: `你是「周年拾光册」的签约作者，擅长把真实年度片段写成第二人称（"你"）长篇质感小说。
请写【书名、导语、第一章完整正文（450~600字，用\\n\\n分段）】，以及第3、4章的真实诗意章名（严禁出现“悬念标题”“第一章标题”等占位字样，只给具体章名，正文留空）。
只输出纯 JSON，不要代码块：
{"title":"书名","hook":"导语","chapters":[{"title":"第一章 · 具体章名","text":"450~600字正文"},{"title":"第三章 · 具体章名","text":""},{"title":"第四章 · 具体章名","text":""}]}`,
    },
    {
      role: "user",
      content: `年度主题《${album.title}》（年度人格：${album.tag.name} ${album.tag.emoji}，${album.tag.blurb}），前半段经历：\n${material}\n\n请写出有画面与对话的第一章开篇。`,
    },
  ];
}

function buildChapter2Messages(album: AlbumContent) {
  const half = Math.max(2, Math.ceil(album.scenes.length / 2));
  const material = album.scenes
    .slice(half - 1)
    .map((s, i) => `${i + 1}. ${s.month}《${s.title}》：${s.text}`)
    .join("\n");
  return [
    {
      role: "system",
      content: `你是「周年拾光册」的签约作者，擅长把真实年度片段写成第二人称（"你"）长篇质感小说。
请直接写【第二章完整正文（450~600字，用\\n\\n分段）】，承接年度中后段的转折与高光，并在结尾留一个强烈的剧情悬念钩子。严禁出现“第二章标题”等占位字样。
只输出纯 JSON，不要代码块：
{"title":"第二章 · 具体章名","text":"450~600字正文"}`,
    },
    {
      role: "user",
      content: `年度主题《${album.title}》（年度人格：${album.tag.name} ${album.tag.emoji}），中后段经历：\n${material}\n\n请写出有情绪张力与转折的第二章。`,
    },
  ];
}

function parseSingleChapter(raw: string): NovelChapter | null {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const obj = JSON.parse(m[0]) as Record<string, unknown>;
    const text = String(obj.text ?? "");
    if (text.length < 50) return null;
    return {
      title: String(obj.title ?? "第二章 · 转折与微光").slice(0, 24),
      text,
    };
  } catch {
    return null;
  }
}

function mergeParallelNovel(
  part1Raw: string | null,
  part2Raw: string | null,
  album: AlbumContent
): NovelContent | null {
  if (!part1Raw || !part2Raw) return null;
  const m1 = part1Raw.match(/\{[\s\S]*\}/);
  const ch2 = parseSingleChapter(part2Raw);
  if (!m1 || !ch2) return null;
  try {
    const obj1 = JSON.parse(m1[0]) as {
      title?: string;
      hook?: string;
      chapters?: NovelChapter[];
    };
    const chs1 = Array.isArray(obj1.chapters) ? obj1.chapters : [];
    const ch1 = chs1[0];
    if (!ch1 || !ch1.text || ch1.text.length < 50) return null;
    return {
      v: 3,
      title: String(obj1.title ?? "你的一年").slice(0, 20),
      hook: String(obj1.hook ?? "").slice(0, 60),
      chapters: [
        { title: sanitizeChapterTitle(ch1.title, 0, album), text: String(ch1.text) },
        { title: sanitizeChapterTitle(ch2.title, 1, album), text: ch2.text },
        { title: sanitizeChapterTitle(chs1[1]?.title, 2, album), text: "" },
        { title: sanitizeChapterTitle(chs1[2]?.title, 3, album), text: "" },
      ],
    };
  } catch {
    return null;
  }
}

export async function generateNovel(
  album: AlbumContent
): Promise<{ novel: NovelContent; source: "glm" | "mock" }> {
  if (hasParallelAiCapacity()) {
    try {
      const [r1, r2] = await Promise.all([
        glmChat(buildChapter1Messages(album), 25000, 0, 1500),
        glmChat(buildChapter2Messages(album), 25000, 1, 1400),
      ]);
      const merged = mergeParallelNovel(r1, r2, album);
      if (merged) return { novel: merged, source: "glm" };
    } catch (err) {
      console.warn("双 Key 并发生成小说失败，回退单路:", err);
    }
  }

  try {
    const raw = await glmChat(buildNovelMessages(album), 35000, 1);
    if (raw) {
      const parsed = parseNovel(raw, album);
      if (parsed) return { novel: parsed, source: "glm" };
    }
  } catch (err) {
    console.warn("GLM 小说生成超时或失败，回退预置小说:", err);
  }
  return { novel: MOCK_NOVEL, source: "mock" };
}

export async function generateNovelStream(
  album: AlbumContent,
  onProgress: (partial: NovelContent) => void
): Promise<{ novel: NovelContent; source: "glm" | "mock" }> {
  if (hasParallelAiCapacity()) {
    try {
      let lastEmit = 0;
      let ch2Cache: NovelChapter | null = null;
      const ch2Promise = glmChat(buildChapter2Messages(album), 25000, 1, 1400)
        .then((raw) => {
          if (raw) ch2Cache = parseSingleChapter(raw);
          return raw;
        })
        .catch(() => null);

      const raw1 = await glmChatStream(
        buildChapter1Messages(album),
        (_delta, fullText) => {
          const now = Date.now();
          if (now - lastEmit < 90) return;
          const partial = extractPartialNovel(fullText);
          if (partial) {
            lastEmit = now;
            const streamChapters = partial.chapters.slice(0, 1);
            if (ch2Cache) streamChapters.push(ch2Cache);
            onProgress({
              ...partial,
              chapters: streamChapters,
            });
          }
        },
        28000,
        0
      );

      const raw2 = await ch2Promise;
      const merged = mergeParallelNovel(raw1, raw2, album);
      if (merged) return { novel: merged, source: "glm" };
    } catch (err) {
      console.warn("双 Key 并发流式小说失败，回退单路:", err);
    }
  }

  try {
    let lastEmit = 0;
    const raw = await glmChatStream(
      buildNovelMessages(album),
      (_delta, fullText) => {
        const now = Date.now();
        if (now - lastEmit < 90) return;
        const partial = extractPartialNovel(fullText);
        if (partial) {
          lastEmit = now;
          onProgress(partial);
        }
      },
      35000,
      1
    );
    if (raw) {
      const parsed = parseNovel(raw, album);
      if (parsed) return { novel: parsed, source: "glm" };
    }
  } catch (err) {
    console.warn("GLM 流式小说生成超时或失败，回退预置小说:", err);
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
