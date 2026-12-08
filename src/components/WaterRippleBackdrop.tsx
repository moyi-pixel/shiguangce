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
    label: "步长 1 · 轻柔微波",
    desc: "极轻摆幅 + 微弱波面明暗，接近静谧",
    dispX: 0.0022,
    dispY: 0.00045,
    shade: 0.055,
    crest: 0.07,
    speed: 0.72,
  },
  2: {
    id: 2,
    label: "步长 2 · 和煦湖波",
    desc: "清晰但克制的水平波浪与柔和波峰光",
    dispX: 0.0034,
    dispY: 0.00075,
    shade: 0.095,
    crest: 0.13,
    speed: 0.88,
  },
  3: {
    id: 3,
    label: "步长 3 · 晴风碎浪（当前默认）",
    desc: "均衡的波面明暗起伏、波峰碎光与流动感",
    dispX: 0.0046,
    dispY: 0.00105,
    shade: 0.14,
    crest: 0.19,
    speed: 1.0,
  },
  4: {
    id: 4,
    label: "步长 4 · 海风涌浪",
    desc: "明显的涌浪节奏与鲜明波峰水光",
    dispX: 0.0058,
    dispY: 0.00135,
    shade: 0.185,
    crest: 0.25,
    speed: 1.15,
  },
  5: {
    id: 5,
    label: "步长 5 · 活力澎湃",
    desc: "强波浪对比度、明快波速与高光",
    dispX: 0.0072,
    dispY: 0.0017,
    shade: 0.23,
    crest: 0.32,
    speed: 1.32,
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

float waveField(vec2 uv, float coverY, float aspect, float t) {
  float distFromShore = max(coverY - 0.14, 0.06);
  float perspY = clamp(1.0 / distFromShore, 1.1, 8.0);

  float st = t * u_speed;
  float x = uv.x * aspect;
  float w1 = sin(perspY * 14.0 - st * 2.5 + sin(x * 2.2 - st * 0.55) * 0.32) * 0.56;
  float w2 = sin(perspY * 26.0 - st * 3.3) * 0.30;
  float w3 = sin(perspY * 42.0 - st * 4.0) * 0.14;
  return w1 + w2 + w3;
}

void main() {
  vec2 coverUv = getCoverUv(v_uv, u_resolution, u_texSize);
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);

  float waterMask = smoothstep(0.21, 0.28, coverUv.y);

  float eps = 0.0022;
  float h0 = waveField(v_uv, coverUv.y, aspect, u_time);
  float hx = waveField(v_uv + vec2(eps / aspect, 0.0), coverUv.y, aspect, u_time);
  float hy = waveField(v_uv + vec2(0.0, eps), coverUv.y, aspect, u_time);
  vec2 waveGrad = vec2(hx - h0, hy - h0) / eps;

  float depthScale = smoothstep(0.20, 0.85, coverUv.y);
  vec2 disp = vec2(
    waveGrad.x * (u_dispX * 0.35) + h0 * u_dispX,
    waveGrad.y * u_dispY * 0.025
  ) * waterMask * (0.55 + 0.45 * depthScale);

  vec2 sampleUv = clamp(coverUv + disp, vec2(0.002), vec2(0.998));
  vec3 color = texture2D(u_texture, sampleUv).rgb;

  if (u_brighten > 0.5) {
    color = color * 1.15 + vec3(0.015, 0.035, 0.035);
    float luma = dot(color, vec3(0.299, 0.587, 0.114));
    color = mix(vec3(luma), color, 1.24);
  }

  // 真实波浪的迎光面/背光面明暗起伏（决定是“波浪”而非单纯“扭曲”）
  float slope = clamp(waveGrad.y / 38.0, -1.0, 1.0);
  color *= 1.0 + slope * u_shade * waterMask;

  // 清晰柔和的波峰高光
  float crest = smoothstep(0.42, 0.94, slope);
  color += vec3(0.78, 0.98, 1.0) * crest * u_crest * waterMask;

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
