import { existsSync } from "fs";
import path from "path";

const SCENE_EXTS = [".jpg", ".jpeg", ".webp", ".png"];

/** 服务端检测 public/scenes/<id>.* 是否存在（存在哪张就启用哪张，避免未放图时裂图） */
export function resolveAvailableScenes(preferredIds: string[]): string[] {
  const dir = path.join(process.cwd(), "public", "scenes");
  const hasFile = (id: string) =>
    SCENE_EXTS.some((ext) => existsSync(path.join(dir, `${id}${ext}`)));

  const matched = preferredIds.filter(hasFile);
  if (matched.length >= 3) return matched;

  const defaults = [
    "night-hills",
    "city-night",
    "rain-street",
    "train-window",
    "windowsill-plant",
    "sea-dawn",
    "fireworks",
  ].filter(hasFile);

  return Array.from(new Set([...matched, ...defaults]));
}

export function resolveSceneId(preferred: string, fallback: string): string {
  const dir = path.join(process.cwd(), "public", "scenes");
  const ok = SCENE_EXTS.some((ext) =>
    existsSync(path.join(dir, `${preferred}${ext}`))
  );
  return ok ? preferred : fallback;
}

export function resolveScenePublicUrl(id: string): string {
  const dir = path.join(process.cwd(), "public", "scenes");
  const ext = SCENE_EXTS.find((e) => existsSync(path.join(dir, `${id}${e}`)));
  return `/scenes/${id}${ext ?? ".jpg"}`;
}
