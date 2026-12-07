import { useEffect, useRef, useState } from "react";
import "../environment.css";

const VERTEX = `
attribute vec2 position;
varying vec2 uv;
void main() { uv = vec2((position.x + 1.0) * .5, (1.0 - position.y) * .5); gl_Position = vec4(position, 0.0, 1.0); }
`;

// All masks use source-image coordinates, so the same real foliage/water remains
// animated when object-fit crops the photograph differently on a narrow screen.
const FRAGMENT = `
precision mediump float;
uniform sampler2D photo;
uniform vec2 crop;
uniform float clock;
uniform float scene;
uniform vec2 pointer;
uniform float gust;
varying vec2 uv;
float oval(vec2 p, vec2 center, vec2 radius) {
  return 1.0 - smoothstep(.35, 1.0, length((p - center) / radius));
}
void main() {
  vec2 p = (uv - .5) * crop + .5;
  vec2 offset = vec2(0.0);
  float light = 0.0;
  if (scene < .5 || scene > 2.5) {
    // Conservative water-only band stays above the foreground rock and below
    // the headland; the shoreline slopes down toward the right of the photo.
    float horizon = mix(.674, .622, smoothstep(.08, .42, p.x));
    float beachEdge = .704 + .055 * p.x;
    float sea = smoothstep(horizon, horizon + .018, p.y)
      * (1.0 - smoothstep(beachEdge, beachEdge + .012, p.y))
      * smoothstep(.10, .15, p.x);
    // The bottle in the original coast image must remain perfectly still.
    sea *= 1.0 - (smoothstep(.40, .435, p.x) * (1.0 - smoothstep(.585, .62, p.x)));
    if (scene > 2.5) {
      float sandEdge = .885 + .09 * p.x;
      sea = smoothstep(horizon, horizon + .022, p.y)
        * (1.0 - smoothstep(sandEdge, sandEdge + .025, p.y));
    }
    float wave = sin(p.y * 160.0 + clock * .85 + sin(p.x * 15.0 + clock * .22));
    offset.y = wave * .0019 * sea;
    offset.x = sin(p.y * 100.0 + clock * .55) * .0012 * sea;
    light = wave * .012 * sea;
    if (scene < .5) {
      float nearby = exp(-length((p - pointer) * vec2(1.0, 2.0)) * 12.0);
      float passingRipple = sin(length(p - pointer) * 85.0 - clock * 3.0);
      offset.y += passingRipple * .001 * gust * nearby * sea;
      light += passingRipple * .008 * gust * nearby * sea;
    }
  } else if (scene < 1.5) {
    float fern = oval(p, vec2(.89,.65), vec2(.23,.36));
    float canopy = oval(p, vec2(.85,.11), vec2(.24,.18));
    float epiphyte = oval(p, vec2(.49,.27), vec2(.105,.19));
    vec3 original = texture2D(photo,p).rgb;
    float leaf = smoothstep(-.025,.055,original.g - original.r) * smoothstep(-.025,.07,original.g - original.b);
    float proximity = .18 + .82 * exp(-length((p - pointer) * vec2(1.0,.8)) * 3.5);
    float wind = gust * proximity;
    float sway = sin(clock * 4.5 - p.x * 12.0 - p.y * 8.0);
    offset.x = (.006 * fern + .004 * canopy + .003 * epiphyte) * wind * sway * leaf;
    offset.y = (.002 * fern + .003 * canopy) * wind * sin(clock * 3.9 - p.x * 11.0) * leaf;
  } else {
    // Existing clouds drift; mountain silhouettes and foreground rocks stay fixed.
    float clouds = 1.0 - smoothstep(.16,.245,p.y);
    offset.x = sin(clock * .11 + p.y * 13.0) * .0027 * clouds;
    offset.y = sin(clock * .09 + p.x * 9.0) * .0007 * clouds;
    float mist = oval(p, vec2(.55,.37), vec2(.37,.045));
    light = mist * (.006 + .006 * sin(p.x * 13.0 - clock * .18));
  }
  vec3 color = texture2D(photo, clamp(p + offset, vec2(.001), vec2(.999))).rgb;
  gl_FragColor = vec4(color + light,1.0);
}
`;

const KINDS = { beach: 0, trail: 1, remote: 2, shore: 3 };

export default function EnvironmentScene({ src, alt, kind, motion, active = true, className = "" }) {
  const root = useRef(null);
  const photo = useRef(null);
  const canvas = useRef(null);
  const controller = useRef(null);
  const flags = useRef({ motion, active });
  const [ready, setReady] = useState(false);
  flags.current = { motion, active };

  useEffect(() => {
    const container = root.current;
    const surface = canvas.current;
    const image = photo.current;
    let disposed = false;
    let failed = false;
    let visible = false;
    let frame = 0;
    let previous = 0;
    let elapsed = 0;
    let gust = 0;
    let entered = false;
    let gl;
    let program;
    let texture;
    let buffer;
    let vertex;
    let fragment;
    let uniforms;
    let crop = [1, 1];
    let pointer = [.8, .6];
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    setReady(false);

    const draw = () => {
      if (!gl || !uniforms || disposed || failed) return;
      if (gl.isContextLost()) { fail(); return; }
      gl.uniform2f(uniforms.crop, ...crop);
      gl.uniform1f(uniforms.clock, elapsed);
      gl.uniform1f(uniforms.gust, gust);
      gl.uniform2f(uniforms.pointer, ...pointer);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    const tick = (now) => {
      frame = 0;
      if (disposed || failed || !flags.current.motion || !flags.current.active || !visible || document.hidden) {
        previous = 0;
        return;
      }
      const delta = previous ? Math.min((now - previous) / 1000, .05) : 0;
      previous = now;
      elapsed += delta;
      gust *= Math.exp(-delta * 1.05);
      draw();
      if (!failed && flags.current.motion && flags.current.active && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      const shouldRun = !disposed && !failed && flags.current.motion && flags.current.active && visible && !document.hidden && uniforms;
      if (shouldRun && !frame) {
        if (!entered) { gust = 1.35; entered = true; }
        previous = 0;
        frame = requestAnimationFrame(tick);
      } else if (!shouldRun) {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
        if (!flags.current.active) entered = false;
      }
    };
    const resize = () => {
      if (!gl || !uniforms || failed || disposed || !image.naturalWidth) return;
      if (gl.isContextLost()) { fail(); return; }
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ratio = rect.width / rect.height;
      const imageRatio = image.naturalWidth / image.naturalHeight;
      crop = ratio > imageRatio ? [1, imageRatio / ratio] : [ratio / imageRatio, 1];
      const resolution = Math.min(window.devicePixelRatio || 1, 1.5, 1400 / rect.width);
      surface.width = Math.round(rect.width * resolution);
      surface.height = Math.round(rect.height * resolution);
      gl.viewport(0, 0, surface.width, surface.height);
      draw();
    };
    const move = (event) => {
      if (!fine || !flags.current.motion || !flags.current.active || (kind !== "trail" && kind !== "beach")) return;
      const rect = container.getBoundingClientRect();
      const local = [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
      pointer = [(local[0] - .5) * crop[0] + .5, (local[1] - .5) * crop[1] + .5];
      gust = Math.min(1.6, gust + .22);
    };
    const fail = () => {
      failed = true;
      uniforms = null;
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      if (!disposed) setReady(false);
    };
    const init = () => {
      // App resolves the system preference and explicit opt-in. The prop is
      // authoritative here, including when the first opt-in happens after load.
      if (disposed || failed || !flags.current.motion || !image.complete || !image.naturalWidth || gl) return;
      try {
        gl = surface.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power", preserveDrawingBuffer: false });
        if (!gl) { fail(); return; }
        const compile = (type, source) => {
          const shader = gl.createShader(type);
          gl.shaderSource(shader, source);
          gl.compileShader(shader);
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); throw new Error("Environmental shader unavailable"); }
          return shader;
        };
        vertex = compile(gl.VERTEX_SHADER, VERTEX);
        fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
        program = gl.createProgram();
        gl.attachShader(program, vertex);
        gl.attachShader(program, fragment);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Environmental shader unavailable");
        gl.useProgram(program);
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program,"position");
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
        texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,texture);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
        uniforms = Object.fromEntries(["crop","clock","gust","pointer","scene"].map(name => [name,gl.getUniformLocation(program,name)]));
        gl.uniform1f(uniforms.scene,KINDS[kind] ?? 0);
        resize();
        if (failed) return;
        setReady(true);
        sync();
      } catch { fail(); }
    };
    controller.current = { init, sync };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: 0 });
    observer.observe(container);
    const resizer = new ResizeObserver(resize);
    resizer.observe(container);
    image.addEventListener("load",init);
    container.addEventListener("pointermove",move,{passive:true});
    surface.addEventListener("webglcontextlost",fail);
    document.addEventListener("visibilitychange",sync);
    init();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizer.disconnect();
      image.removeEventListener("load",init);
      container.removeEventListener("pointermove",move);
      surface.removeEventListener("webglcontextlost",fail);
      document.removeEventListener("visibilitychange",sync);
      controller.current = null;
      if (gl) {
        if (texture) gl.deleteTexture(texture);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        if (vertex) gl.deleteShader(vertex);
        if (fragment) gl.deleteShader(fragment);
      }
    };
  }, [src, kind]);

  useEffect(() => {
    if (motion) controller.current?.init();
    controller.current?.sync();
  }, [motion, active]);

  return (
    <div ref={root} className={`environment-scene ${className}`} data-scene={kind} data-rendered={ready ? "animated" : "static"}>
      <img ref={photo} src={src} alt={alt} width="1584" height="992" decoding="async" loading={kind === "shore" ? "eager" : "lazy"} />
      <canvas ref={canvas} className={ready ? "is-ready" : ""} aria-hidden="true" />
    </div>
  );
}
