"use client";

import { useEffect, useRef } from "react";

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
  // 真实透视映射（岸线在 coverY ≈ 0.21，远密近疏）
  float distFromShore = max(coverY - 0.14, 0.06);
  float perspY = clamp(1.0 / distFromShore, 1.1, 8.0);

  // 严格匹配原图水平波纹，沿统一微风节奏推进
  float x = uv.x * aspect;
  float w1 = sin(perspY * 8.5 - t * 2.2 + sin(x * 2.6 - t * 0.65) * 0.45) * 0.55;
  float w2 = sin(perspY * 15.5 - t * 2.9 - x * 1.3) * 0.30;
  float w3 = sin(x * 4.8 - t * 1.45 + perspY * 2.8) * 0.15;
  return w1 + w2 + w3;
}

void main() {
  vec2 coverUv = getCoverUv(v_uv, u_resolution, u_texSize);
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);

  // 精确对齐原图 21% 处的湖岸线，岸上树木完全静止，水面柔和过渡
  float waterMask = smoothstep(0.21, 0.28, coverUv.y);

  float eps = 0.0025;
  float h0 = waveField(v_uv, coverUv.y, aspect, u_time);
  float hx = waveField(v_uv + vec2(eps / aspect, 0.0), coverUv.y, aspect, u_time);
  float hy = waveField(v_uv + vec2(0.0, eps), coverUv.y, aspect, u_time);
  vec2 waveGrad = vec2(hx - h0, hy - h0) / eps;

  // 清晰可见的倒影水平微摆 + 轻柔纵向波浪起伏（约 6~10px，既有活水感又顺滑自然）
  float depthScale = smoothstep(0.20, 0.85, coverUv.y);
  vec2 disp = vec2(
    waveGrad.x * 0.0018 + h0 * 0.0046,
    waveGrad.y * 0.00042
  ) * waterMask * (0.55 + 0.45 * depthScale);

  vec2 sampleUv = clamp(coverUv + disp, vec2(0.002), vec2(0.998));
  vec3 color = texture2D(u_texture, sampleUv).rgb;

  if (u_brighten > 0.5) {
    color = color * 1.15 + vec3(0.015, 0.035, 0.035);
    float luma = dot(color, vec3(0.299, 0.587, 0.114));
    color = mix(vec3(luma), color, 1.24);
  }

  // 柔和自然的水波反光（不刺眼、不成白条，但能清晰看清波纹流动）
  vec3 normal = normalize(vec3(-waveGrad.x * 0.014, -waveGrad.y * 0.014, 1.0));
  vec3 lightDir = normalize(vec3(0.12, -0.45, 0.88));
  float spec = pow(max(dot(normal, lightDir), 0.0), 18.0);
  color += vec3(0.84, 0.98, 1.0) * spec * (u_brighten > 0.5 ? 0.14 : 0.09) * waterMask;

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

/** 湖面 WebGL 实时海风波浪背景层：纯净单一风向涌浪，无点波干扰 */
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
        gl.uniform1i(uTexture, 0);
        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.uniform2f(uTexSize, texWidth, texHeight);
        gl.uniform1f(uTime, performance.now() / 1000);
        gl.uniform1f(uBrighten, brighten ? 1.0 : 0.0);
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
