/** 前后端共用：面试问题、人格标签库、成品数据结构（不含任何服务端依赖） */

export const INTERVIEW_QUESTIONS: string[] = [
  "过去一年里，哪件事让你最有成就感？",
  "有没有哪个人，这一年你特别想感谢？为什么？",
  "这一年你熬过最难的一个时刻是什么时候？",
  "有没有什么小习惯或小东西，默默陪伴了你一整年？",
  "年初立的目标，完成了几个？有什么想对年初的自己说的？",
  "用一个词形容你的这一年，你会说什么？",
];

/** 12 个人格标签（模型只能从中选，不自创） */
export const TAG_PRESETS: string[] = [
  "破浪者",
  "守静者",
  "点灯人",
  "拾穗者",
  "追光者",
  "织网人",
  "远行者",
  "栽种者",
  "观察者",
  "摆渡人",
  "收藏家",
  "烟火收集者",
];

export interface Scene {
  month: string;
  title: string;
  text: string;
}

export interface AlbumContent {
  title: string;
  subtitle: string;
  scenes: Scene[];
  /** 每个场景的情绪值 1~10，长卷起伏用 */
  curve: number[];
  tag: { name: string; emoji: string; blurb: string };
}
