"use client";

import { useEffect, useRef } from "react";

interface RippleEvent {
  x: number;
  y: number;
  startTime: number;
  strength: number;
}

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
uniform vec4 u_ripples[8]; // xy: normalized screen pos, z: age (sec, <=0 inactive), w: strength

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

float waveField(vec2 p, float t) {
  // 统一海风方向：所有波浪沿同一风向齐步推进，绝不交叉打架
  vec2 windDir = normalize(vec2(0.18, 0.98));
  float u = dot(p, windDir);
  float v = dot(p, vec2(-windDir.y, windDir.x));
  // 极舒缓的长波长侧向微弧，避免机械直线感
  float sway = sin(v * 2.0 - t * 0.45) * 0.38;

  float swell1 = sin(u * 12.0 - t * 2.5 + sway) * 0.56;
  float swell2 = sin(u * 22.0 - t * 3.4 + sway * 0.5) * 0.28;
  float breeze = sin(u * 35.0 - t * 4.2) * 0.14;
  return swell1 + swell2 + breeze;
}

float rippleField(vec2 uv, float aspect) {
  float sum = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 r = u_ripples[i];
    if (r.z <= 0.0) continue;
    vec2 diff = uv - r.xy;
    diff.x *= aspect;
    diff.y *= 1.55; // 湖面透视压扁
    float dist = length(diff);
    float radius = r.z * 0.24;
    float ringDist = dist - radius;
    float envelope = exp(-ringDist * ringDist * 190.0) * exp(-r.z * 0.85);
    float fadeIn = smoothstep(0.0, 0.15, r.z);
    sum += sin(ringDist * 78.0 - r.z * 4.0) * envelope * fadeIn * r.w;
  }
  return sum;
}

void main() {
  vec2 coverUv = getCoverUv(v_uv, u_resolution, u_texSize);
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);

  // 上方天空/远山保持稳定，湖面区域逐步进入强波动
  float waterMask = smoothstep(0.18, 0.38, coverUv.y);

  vec2 wp = vec2(v_uv.x * aspect, v_uv.y * 1.35);
  float eps = 0.0025;

  float h0 = waveField(wp, u_time);
  float hx = waveField(wp + vec2(eps, 0.0), u_time);
  float hy = waveField(wp + vec2(0.0, eps), u_time);
  vec2 waveGrad = vec2(hx - h0, hy - h0) / eps;

  float r0 = rippleField(v_uv, aspect);
  float rx = rippleField(v_uv + vec2(eps / aspect, 0.0), aspect);
  float ry = rippleField(v_uv + vec2(0.0, eps), aspect);
  vec2 rippleGrad = vec2(rx - r0, ry - r0) / eps;

  vec2 disp = (waveGrad * 0.00145 + rippleGrad * 0.0030) * waterMask;
  // 轻微纵深透视感：越靠近前景波幅越大
  disp *= (0.65 + 0.55 * v_uv.y);

  vec2 sampleUv = clamp(coverUv + disp, vec2(0.002), vec2(0.998));
  vec3 color = texture2D(u_texture, sampleUv).rgb;

  // 提亮与鲜艳度增强（无多余光带，保持通透湖水色彩）
  if (u_brighten > 0.5) {
    color = color * 1.15 + vec3(0.02, 0.04, 0.04);
    float luma = dot(color, vec3(0.299, 0.587, 0.114));
    color = mix(vec3(luma), color, 1.24);
  }

  // 顺着统一海风波峰的灵动阳光高光
  vec3 normal = normalize(vec3(-(waveGrad.x * 0.036 + rippleGrad.x * 0.075), -(waveGrad.y * 0.036 + rippleGrad.y * 0.075), 1.0));
  vec3 lightDir = normalize(vec3(0.20, -0.45, 0.87));
  float spec = pow(max(dot(normal, lightDir), 0.0), 18.0);
  color += vec3(0.84, 0.98, 1.0) * spec * (u_brighten > 0.5 ? 0.32 : 0.19) * waterMask;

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

/** 湖面 WebGL 实时像素折射水波背景层：直接驱动湖水像素波动、涌浪与交互涟漪 */
export function WaterRippleBackdrop({
  imageUrl,
  tintClass,
  enableRipple = true,
  brighten = false,
}: {
  imageUrl: string;
  tintClass: string;
  enableRipple?: boolean;
  brighten?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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
    const uRipples = gl.getUniformLocation(program, "u_ripples");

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

    let width = 0;
    let height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener("resize", resize);

    const ripples: RippleEvent[] = [];
    const spawnRipple = (nx: number, ny: number, strength = 1, ageOffset = 0) => {
      const now = performance.now() / 1000;
      if (ripples.length >= 8) ripples.shift();
      ripples.push({
        x: nx,
        y: ny,
        startTime: now - ageOffset,
        strength,
      });
    };

    // 首屏错峰 2 处清晰涟漪，保持开屏节奏感
    spawnRipple(0.26, 0.62, 1.1, 0.2);
    spawnRipple(0.74, 0.56, 1.0, 0.85);

    let lastMove = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMove < 120) return;
      lastMove = now;
      const ny = e.clientY / Math.max(height, 1);
      if (ny < 0.18) return;
      spawnRipple(e.clientX / Math.max(width, 1), ny, 1.15);
    };

    const onPointerDown = (e: PointerEvent) => {
      const ny = e.clientY / Math.max(height, 1);
      if (ny < 0.15) return;
      spawnRipple(e.clientX / Math.max(width, 1), ny, 1.55);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let rafId = 0;
    let lastAutoSpawn = performance.now() / 1000;
    const rippleArray = new Float32Array(8 * 4);

    const render = () => {
      const nowSec = performance.now() / 1000;

      if (nowSec - lastAutoSpawn > 1.15) {
        lastAutoSpawn = nowSec;
        spawnRipple(
          0.14 + Math.random() * 0.72,
          0.35 + Math.random() * 0.55,
          0.95 + Math.random() * 0.35
        );
      }

      if (textureReady) {
        for (let i = 0; i < 8; i++) {
          const r = ripples[i];
          if (r) {
            const age = nowSec - r.startTime;
            if (age > 0 && age < 4.5) {
              rippleArray[i * 4] = r.x;
              rippleArray[i * 4 + 1] = r.y;
              rippleArray[i * 4 + 2] = age;
              rippleArray[i * 4 + 3] = r.strength;
            } else {
              rippleArray[i * 4 + 2] = -1;
            }
          } else {
            rippleArray[i * 4 + 2] = -1;
          }
        }

        gl.uniform1i(uTexture, 0);
        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.uniform2f(uTexSize, texWidth, texHeight);
        gl.uniform1f(uTime, nowSec);
        gl.uniform1f(uBrighten, brighten ? 1.0 : 0.0);
        gl.uniform4fv(uRipples, rippleArray);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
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
