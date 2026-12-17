// V9: the V7 dunes at night, calm and with few details (A), and the same dunes under a rising moon (B).
// The folds breathe, a soft silver light travels along the crests, and the moon rises slowly mid-film.
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {retry, tw, useT} from './lib';

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v=p*.5+.5; v.y=1.-v.y; gl_Position=vec4(p,0.,1.); }`;
const FRAG = `
precision highp float;
varying vec2 v; uniform sampler2D A, B; uniform float t, m;
const vec2 R = vec2(3840., 2160.);
vec4 w(float a){ return vec4(-a*a*a+3.*a*a-3.*a+1., 3.*a*a*a-6.*a*a+4., -3.*a*a*a+3.*a*a+3.*a+1., a*a*a)/6.; }
vec3 bic(sampler2D s, vec2 uv){           // smooth cubic upscale to 4K, no blocky edges
  vec2 q=uv*R-.5, f=fract(q); q-=f; vec4 x=w(f.x), y=w(f.y);
  vec4 c=vec4(q.x-.5,q.x+1.5,q.y-.5,q.y+1.5), g=vec4(x.x+x.y,x.z+x.w,y.x+y.y,y.z+y.w);
  vec4 o=(c+vec4(x.y,x.w,y.y,y.w)/g)/vec4(R.x,R.x,R.y,R.y);
  float sx=g.x/(g.x+g.y), sy=g.z/(g.z+g.w);
  return mix(mix(texture2D(s,o.yw).rgb,texture2D(s,o.xw).rgb,sx),mix(texture2D(s,o.yz).rgb,texture2D(s,o.xz).rgb,sx),sy);
}
vec3 sharp(sampler2D s, vec2 uv){ vec3 c=bic(s,uv), n=(texture2D(s,uv+vec2(1.3,0.)/R).rgb+texture2D(s,uv-vec2(1.3,0.)/R).rgb+texture2D(s,uv+vec2(0.,1.3)/R).rgb+texture2D(s,uv-vec2(0.,1.3)/R).rgb)*.25; return c+(c-n)*.12; }
vec2 flow(vec2 u, float k){               // slow swell, stronger in the foreground
  float d=k*(.35+u.y);
  return vec2(sin(u.y*5.+t*.42)*.006+sin(u.x*3.+t*.27)*.004, sin(u.x*5.5-t*.5)*.0085+sin(u.x*2.3+u.y*4.+t*.33)*.0075)*d;
}
float band(float x, float c, float s){ float d=(x-c)/s; return exp(-d*d); }
void main(){
  vec2 z=(v-.5)*(.955-.012*sin(t*.11))+.5; z.x+=.008*sin(t*.13);
  // dusk dunes
  float land=smoothstep(.34,.74,z.y+.22*smoothstep(.55,1.,z.x));
  vec3 a=sharp(A, z+flow(z,land)); float la=dot(a,vec3(.3,.55,.15));
  float run=mod(t*.085,1.6)-.3;
  float crest=smoothstep(.35,.75,la);
  a+=a*land*(.16*band(z.x+.25*z.y,run+.2,.22)*smoothstep(.1,.5,la)) + vec3(.86,.84,.95)*crest*land*.18*band(z.x,run,.12);
  // the same dunes under the moon: identical geometry, so a slow dissolve reads as the moon rising
  vec3 b=sharp(B, z+flow(z,land));
  b+=b*land*(.16*band(z.x+.25*z.y,run+.2,.22)*smoothstep(.1,.5,la)) + vec3(.86,.84,.95)*crest*land*.18*band(z.x,run,.12);
  vec3 c=mix(a,b,clamp(m,0.,1.));
  float n=fract(sin(dot(gl_FragCoord.xy+fract(t)*91.7,vec2(12.9898,78.233)))*43758.5453);
  gl_FragColor=vec4(c+(n-.5)*.009,1.);   // light dither: no colour banding on big skies
}`;

export const Backdrop: React.FC = () => {
  const t = useT();
  const ref = useRef<HTMLCanvasElement>(null);
  const gl = useRef<{g: WebGLRenderingContext; u: (n: string) => WebGLUniformLocation | null} | null>(null);
  const [ready, setReady] = useState(false);
  const [hold] = useState(() => delayRender('backdrop'));
  useEffect(() => {
    (async () => {
      const g = ref.current!.getContext('webgl', {preserveDrawingBuffer: true, antialias: false});
      if (!g) throw new Error('WebGL is off: render with --gl=angle');
      const prog = g.createProgram()!;
      for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) {
        const s = g.createShader(type)!;
        g.shaderSource(s, src);
        g.compileShader(s);
        if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) ?? 'shader');
        g.attachShader(prog, s);
      }
      g.linkProgram(prog);
      g.useProgram(prog);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const loc = g.getAttribLocation(prog, 'p');
      g.enableVertexAttribArray(loc);
      g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
      await Promise.all(['night-dunes', 'moon-dunes'].map(async (n, i) => {
        const im = await retry(async () => {
          const x = new Image();
          x.src = staticFile(`plates/${n}.png`);
          await x.decode();
          return x;
        });
        g.activeTexture(g.TEXTURE0 + i);
        g.bindTexture(g.TEXTURE_2D, g.createTexture());
        g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im);
        for (const [k, val] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, val);
      }));
      const u = (n: string) => g.getUniformLocation(prog, n);
      g.uniform1i(u('A'), 0);
      g.uniform1i(u('B'), 1);
      gl.current = {g, u};
      setReady(true);
    })().catch(cancelRender);
  }, []);
  useLayoutEffect(() => {
    if (!gl.current) return;
    const {g, u} = gl.current;
    g.uniform1f(u('t'), t);
    // the moon rises when the place opens and sets when the memories open
    g.uniform1f(u('m'), t < 34 ? tw(t, 24.4, 26.4) : 1 - tw(t, 41.4, 43.0));
    g.drawArrays(g.TRIANGLES, 0, 3);
    g.finish();
    if (ready) continueRender(hold);
  }, [t, ready, hold]);
  return <canvas ref={ref} data-glisse-backdrop="" width={3840} height={2160} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />;
};
