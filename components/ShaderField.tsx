"use client";

import { useEffect, useRef } from "react";

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

// Slow domain-warped noise, tinted with the chapter accent and pooled toward
// the top so the card's text at the bottom stays calm and readable.
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec3 a;uniform vec3 b;uniform float light;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,s=.5;for(int k=0;k<5;k++){v+=s*n(p);p=p*2.03+vec2(1.7,9.2);s*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r.y;
  float tt=t*.045;
  vec2 q=vec2(fbm(uv*1.6+tt),fbm(uv*1.6-tt+3.1));
  float f=fbm(uv*2.2+q*1.8+vec2(tt*.6,-tt));
  float top=smoothstep(.05,1.,gl_FragCoord.y/r.y);
  float k=smoothstep(.35,.95,f)*mix(.25,1.,top);
  vec3 c=mix(b,a,k*(light>.5?.42:.55));
  float g=(h(gl_FragCoord.xy+fract(t))-.5)*(light>.5?.035:.05);
  gl_FragColor=vec4(c+g,1.);
}`;

function rgb(css: string): [number, number, number] {
  const probe = document.createElement("span");
  probe.style.color = css;
  document.body.appendChild(probe);
  const m = getComputedStyle(probe).color.match(/[\d.]+/g) ?? ["0", "0", "0"];
  probe.remove();
  return [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255];
}

export function ShaderField({ accent, className = "" }: { accent: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, alpha: false });
    if (!gl) return; // no WebGL: the card's flat tint underneath shows instead

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");
    const uA = gl.getUniformLocation(prog, "a");
    const uB = gl.getUniformLocation(prog, "b");
    const uL = gl.getUniformLocation(prog, "light");

    const setColors = () => {
      // Follow the nearest themed ancestor, so a card pinned to dark stays dark.
      const scope = (canvas.parentElement?.closest("[data-theme]") as HTMLElement | null) ?? document.documentElement;
      const light = scope.dataset.theme === "light";
      gl.uniform3fv(uA, rgb(accent));
      gl.uniform3fv(uB, rgb(getComputedStyle(scope).getPropertyValue("--raised").trim() || "#161616"));
      gl.uniform1f(uL, light ? 1 : 0);
    };
    setColors();
    const themeObserver = new MutationObserver(setColors);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uR, w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    const start = performance.now() - Math.random() * 60_000;
    const draw = () => {
      gl.uniform1f(uT, (performance.now() - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced && visible) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    draw();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      themeObserver.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [accent]);

  return <canvas ref={ref} aria-hidden className={`block h-full w-full ${className}`} />;
}
