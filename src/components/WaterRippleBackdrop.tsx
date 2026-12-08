"use client";

import { useEffect, useRef } from "react";

export type WavePresetId = 1 | 2 | 3 | 4 | 5;

export interface WavePreset {
  id: WavePresetId;
  label: string;
  desc: string;
  dispX: number;
  dispY: number;
  shade: number;
  crest: number;
  speed: number;
}

export const WAVE_PRESETS: Record<WavePresetId, WavePreset> = {
  1: {
    id: 1,
    label: "步长 1 · 轻风细波",
    desc: "小尺度细密湖波，轻快微风拂过",
    dispX: 0.0010,
    dispY: 0.0007,
    shade: 0.06,
    crest: 0.10,
    speed: 0.85,
  },
  2: {
    id: 2,
    label: "步长 2 · 拂叶清风",
    desc: "偏急促的细碎波纹，轻盈有灵气",
    dispX: 0.0015,
    dispY: 0.0011,
    shade: 0.09,
    crest: 0.16,
    speed: 1.0,
  },
  3: {
    id: 3,
    label: "步长 3 · 骤风碎浪（当前默认）",
    desc: "风稍微急一点的密集湖面碎波，沙沙灵动",
    dispX: 0.0020,
    dispY: 0.0015,
    shade: 0.12,
    crest: 0.22,
    speed: 1.18,
  },
  4: {
    id: 4,
    label: "步长 4 · 疾风涟漪",
    desc: "明显阵风感、高频碎波与明亮水光",
    dispX: 0.0026,
    dispY: 0.0020,
    shade: 0.15,
    crest: 0.29,
    speed: 1.35,
  },
  5: {
    id: 5,
    label: "步长 5 · 劲风哗响",
    desc: "最急促的小尺度湖波与鲜明碎光",
    dispX: 0.0032,
    dispY: 0.0025,
    shade: 0.18,
    crest: 0.36,
    speed: 1.55,
  },
};

const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;

uniform sampler2D u_texture;
uniform vec2 u_resolution;
uniform vec2 u_texSize;
uniform float u_time;
uniform float u_brighten;
uniform float u_dispX;
uniform float u_dispY;
uniform float u_shade;
uniform float u_crest;
uniform float u_speed;

vec2 getCoverUv(vec2 uv, vec2 viewRes, vec2 texRes) {
  float viewAspect = viewRes.x / max(viewRes.y, 1.0);
  float texAspect = texRes.x / max(texRes.y, 1.0);
  vec2 scale = vec2(1.0);
  if (viewAspect > texAspect) {
    scale.y = texAspect / viewAspect;
  } else {
    scale.x = viewAspect / texAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

void main() {
  vec2 coverUv = getCoverUv(v_uv, u_resolution, u_texSize);
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);

  float waterMask = smoothstep(0.21, 0.28, coverUv.y);
  float st = u_time * u_speed;
  float x = v_uv.x * aspect;
  float y = v_uv.y;

  // 沿南偏西方向（向下偏左，顺应原图岸势与浅滩走向）推进
  vec2 windDir = normalize(vec2(-0.20, 0.98));
  vec2 crossDir = vec2(-windDir.y, windDir.x);
  vec2 pos = vec2(x, y);
  float u = dot(pos, windDir);
  float v = dot(pos, crossDir);

  // 湖面宽窄物理规律：上段较窄处波更细、更快、更急；下段开阔处波更舒展、轻缓
  float narrow = smoothstep(0.88, 0.14, y);
  float warp = sin(v * 4.3 + u * 5.1 - st * 0.9) * 0.55 + cos(v * 7.8 - u * 3.7 + st * 0.7) * 0.35;
  float gustWide = 0.72 + 0.28 * sin(v * 1.9 + u * 1.2 - st * 1.1 + warp * 0.35);
  float gustNarrow = 0.68 + 0.32 * sin(v * 2.7 + u * 1.8 - st * 1.7 + warp * 0.45);
  float gust = mix(gustWide, gustNarrow, narrow);

  // 宽阔区：舒展柔和波
  float pWide1 = u * 48.0 - st * 3.8 + sin(v * 7.5 - st * 1.2 + warp) * 0.75;
  float pWide2 = u * 82.0 - st * 5.0 + cos(v * 13.0 + st * 1.0 - warp * 0.6) * 0.50;
  float waveWide = sin(pWide1) * 0.64 + sin(pWide2) * 0.36;
  float slopeWide = cos(pWide1) * 0.64 + cos(pWide2) * 0.36;

  // 狭窄区：细密急促波
  float pNarrow1 = u * 86.0 - st * 6.0 + sin(v * 12.0 - st * 2.0 + warp) * 0.85;
  float pNarrow2 = u * 142.0 - st * 7.8 + cos(v * 20.0 + st * 1.6 - warp * 0.7) * 0.60;
  float waveNarrow = sin(pNarrow1) * 0.60 + sin(pNarrow2) * 0.40;
  float slopeNarrow = cos(pNarrow1) * 0.60 + cos(pNarrow2) * 0.40;

  float wave = mix(waveWide, waveNarrow, narrow);
  float slope = mix(slopeWide, slopeNarrow, narrow);

  // 折射方向同步对齐南偏西波浪法线与侧向微摆
  float depthScale = 0.50 + 0.50 * y;
  vec2 disp = (crossDir * (wave * u_dispX) + windDir * (slope * u_dispY)) * waterMask * depthScale * gust;

  vec2 sampleUv = clamp(coverUv + disp, vec2(0.002), vec2(0.998));
  vec3 color = texture2D(u_texture, sampleUv).rgb;

  if (u_brighten > 0.5) {
    color = color * 1.15 + vec3(0.015, 0.035, 0.035);
    float lumaBoost = dot(color, vec3(0.299, 0.587, 0.114));
    color = mix(vec3(lumaBoost), color, 1.24);
  }

  // 轻柔紧凑的波面明暗
  color *= 1.0 + slope * u_shade * waterMask * gust;

  // 融进湖水自身色彩的波峰柔光
  float waterLuma = dot(color, vec3(0.299, 0.587, 0.114));
  float lightAdapt = smoothstep(0.12, 0.72, waterLuma);
  float crest = pow(max(0.0, slope), 3.6);
  float organicBreak = 0.45 + 0.55 * sin(v * 19.0 - st * 2.5 + warp * 2.0) * cos(u * 14.0 + st * 1.3);
  vec3 glintColor = mix(color * 1.55, vec3(0.76, 0.98, 0.99), 0.32);
  color += glintColor * crest * u_crest * max(0.0, organicBreak) * (0.45 + 0.55 * lightAdapt) * gust * waterMask;

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** 湖面 WebGL 实时海风波浪背景层：支持 1~5 步长档位夹逼对比 */
export function WaterRippleBackdrop({
  imageUrl,
  tintClass,
  enableRipple = true,
  brighten = false,
  preset = 3,
}: {
  imageUrl: string;
  tintClass: string;
  enableRipple?: boolean;
  brighten?: boolean;
  preset?: WavePresetId;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const presetRef = useRef<WavePreset>(WAVE_PRESETS[preset]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const waveParam = Number(params.get("wave"));
    const resolvedId: WavePresetId =
      waveParam >= 1 && waveParam <= 5
        ? (waveParam as WavePresetId)
        : preset;
    presetRef.current = WAVE_PRESETS[resolvedId];
  }, [preset]);

  useEffect(() => {
    if (!enableRipple) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const posLoc = gl.getAttribLocation(program, "a_position");
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTexture = gl.getUniformLocation(program, "u_texture");
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uTexSize = gl.getUniformLocation(program, "u_texSize");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uBrighten = gl.getUniformLocation(program, "u_brighten");
    const uDispX = gl.getUniformLocation(program, "u_dispX");
    const uDispY = gl.getUniformLocation(program, "u_dispY");
    const uShade = gl.getUniformLocation(program, "u_shade");
    const uCrest = gl.getUniformLocation(program, "u_crest");
    const uSpeed = gl.getUniformLocation(program, "u_speed");

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let texWidth = 1920;
    let texHeight = 1080;
    let textureReady = false;
    let destroyed = false;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (destroyed) return;
      texWidth = img.naturalWidth || 1920;
      texHeight = img.naturalHeight || 1080;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      textureReady = true;
      canvas.style.opacity = "1";
    };
    img.src = imageUrl;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    const render = () => {
      if (textureReady) {
        const p = presetRef.current;
        gl.uniform1i(uTexture, 0);
        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.uniform2f(uTexSize, texWidth, texHeight);
        gl.uniform1f(uTime, performance.now() / 1000);
        gl.uniform1f(uBrighten, brighten ? 1.0 : 0.0);
        gl.uniform1f(uDispX, p.dispX);
        gl.uniform1f(uDispY, p.dispY);
        gl.uniform1f(uShade, p.shade);
        gl.uniform1f(uCrest, p.crest);
        gl.uniform1f(uSpeed, p.speed);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [imageUrl, enableRipple, brighten]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-30 scale-105 bg-cover bg-center print:hidden"
        style={{
          backgroundImage: `url('${imageUrl}')`,
          filter: brighten
            ? "brightness(1.18) saturate(1.26) contrast(1.03)"
            : undefined,
        }}
      />

      {enableRipple && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-20 h-full w-full opacity-0 transition-opacity duration-300 print:hidden"
        />
      )}

      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 -z-10 print:hidden ${tintClass}`}
      />
    </>
  );
}
