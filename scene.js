/* The living picture behind the page. One painting, moved by a small shader: camera, depth, water, wind, flames and the time of day.
   Each invitation passes its own `look` (what moves) in script.js. Without WebGL the painting is shown as it is. */
const Scene = (() => {
  const HEAD = `#version 300 es
precision highp float; uniform sampler2D I; uniform sampler2D D; uniform vec2 R, C, P; uniform float A, Z, T, L, O; uniform vec4 K; uniform vec3 F[36]; uniform int N; out vec4 o;
float h1(float n){ return fract(sin(n*91.17)*47453.5); } float h2(vec2 p){ uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334673U,3812015801U); uint n=(q.x^q.y)*1597334673U; n^=n>>15; return float((n*2246822519U)>>8)/16777216.; }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return noise(p)*.55+noise(p*2.1+7.)*.28+noise(p*4.3+3.)*.17; }
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
vec3 pic(vec2 u){ return texture(I,u).rgb; }
float box(vec2 u, vec2 a, vec2 b, float e){ vec2 q=smoothstep(a-e,a+e,u)*(1.-smoothstep(b-e,b+e,u)); return q.x*q.y; }
vec2 breeze(vec2 u, float k){ float t=T*.7; return k*vec2(sin(t+u.y*9.+noise(u*7.)*4.)+.5*sin(t*2.3+u.x*31.),.6*cos(t*1.2+u.x*13.+noise(u*9.)*3.)); }
vec2 ripple(vec2 u, float far, float k){ float q=1./(abs(u.y-far)+.02), n=noise(vec2(u.x*38.,q*2.4+T*.5)); return k*vec2(sin(q*2.6+T*1.5+n*6.),.55*cos(q*3.7-T*1.2+n*5.)); }
float flick(float i){ return .84+.3*(noise(vec2(T*3.1+i*17.,i))-.5)+.16*sin(T*11.+i*5.)*noise(vec2(T*1.7,i*3.)); }
vec2 flames(vec2 u){ for(int i=0;i<N;i++){ vec2 q=(u-F[i].xy)*vec2(A,1.); if(abs(q.x)<.012&&q.y<.006&&q.y>-.05) u.x+=sin(T*6.+float(i)*4.+q.y*70.)*.0022*smoothstep(.006,-.03,q.y)*smoothstep(.012,.004,abs(q.x)); } return u; }
float lit(float i){ return smoothstep(0.,.12,O*1.15-i/float(max(N,1))); }
float glows(vec2 u){ float g=0.; for(int i=0;i<N;i++){ vec2 q=(u-F[i].xy)*vec2(A,1.); g+=lit(float(i))*flick(float(i))*exp(-dot(q,q)/(F[i].z*F[i].z)); } return g; }
float stars(vec2 u, float n){ vec2 g=u*vec2(A,1.)*n,i=floor(g),f=fract(g)-.5; float s=h2(i); if(s<.86) return 0.; f+=(vec2(h2(i+3.),h2(i+9.))-.5)*.7; return exp(-dot(f,f)*(90.+500.*h2(i+1.)))*(.55+.45*sin(T*(1.+3.*h2(i+5.))+s*40.)); }
float comet(vec2 u, float every){ float k=floor(T/every),t=fract(T/every)*every; vec2 a=vec2(.15+.6*h1(k),.04+.16*h1(k+3.)),d=normalize(vec2(1.,.32)),q=(u-a)*vec2(A,1.); float s=dot(q,d),w=abs(dot(q,vec2(-d.y,d.x))),e=t*1.3; return t>1.3?0.:smoothstep(.0022,0.,w)*smoothstep(e-.3,e,s)*step(s,e)*(1.-t/1.3); }
`
  const TAIL = `
void main(){ vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R; float ra=R.x/R.y; vec2 v=vec2(min(1.,ra/A),min(1.,A/ra))/Z; vec2 u=C+(s-.5)*v, m=u;
 for(int i=0;i<2;i++) m=u+P*(depth(m)-.35)*.03;
 vec3 c=paint(m); c=over(c,s,m,ra);
 float vg=length((s-.5)*vec2(.9,1.)); c*=1.-.35*smoothstep(.35,.85,vg)*VIGNETTE; c+=(h2(gl_FragCoord.xy+floor(fract(T)*91.))-.5)*.018; o=vec4(c,1); }`
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  return { async start({ canvas, look, focus, path = [], lights = [], zoom = 1.08, vignette = 1, mask, onReady }) {
    const img = new Image(); img.src = 'assets/scene.webp'; await img.decode()
    const S = { open: calm ? 1 : 0, zoom: 1, cx: null, touch: [.5, .5, 0, 0], mood: 0, still: calm, mask: null }
    let g; try { g = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }) } catch {}
    const flat = () => { document.documentElement.classList.add('flat'); return S }
    if (!g) return flat()
    const make = (type, src) => { const h = g.createShader(type); g.shaderSource(h, src); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) console.error(g.getShaderInfoLog(h)); return h }
    const p = g.createProgram(), U = {}, u = (n) => (U[n] ??= g.getUniformLocation(p, n)), A = img.naturalWidth / img.naturalHeight
    g.attachShader(p, make(g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'))
    g.attachShader(p, make(g.FRAGMENT_SHADER, HEAD + look + TAIL.replace('VIGNETTE', vignette.toFixed(2)))); g.linkProgram(p)
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return flat()
    const texture = (unit, src, mip) => { g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); if (mip) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE) }
    try { texture(0, img, true); if (mask) texture(1, mask) } catch { return flat() } // opened straight from a folder
    S.dirty = false
    g.useProgram(p); g.uniform1i(u('I'), 0); g.uniform1i(u('D'), 1); g.uniform1f(u('A'), A); g.uniform1i(u('N'), lights.length); if (lights.length) g.uniform3fv(u('F'), lights.flat())
    let scale = Math.min(devicePixelRatio || 1, 1.5), slow = 0, last = 0, px = 0, py = 0, tx = 0, ty = 0, drawn = 0
    const size = () => { const k = Math.min(scale, 1700 / innerWidth); canvas.width = canvas.clientWidth * k; canvas.height = canvas.clientHeight * k; g.viewport(0, 0, canvas.width, canvas.height); drawn = 0 }
    size(); addEventListener('resize', size)
    if (!calm) addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5 }, { passive: true })
    const windows = [...document.querySelectorAll('[data-window]')], ease = (x) => x * x * (3 - 2 * x)
    const seen = () => S.busy || windows.some((w) => { const r = w.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight })
    const frame = (now) => {
      requestAnimationFrame(frame)
      if (document.hidden || !seen()) { last = 0; return }
      if (calm && drawn > 2 && S.at === scrollY) return
      if (last) { const d = now - last; slow = slow * .95 + d * .05; if (slow > 30 && scale > .7 && drawn > 90) { scale *= .8; slow = 16; size() } } last = now
      const max = document.documentElement.scrollHeight - innerHeight, q = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0; S.at = scrollY
      px += (tx - px) * .05; py += (ty - py) * .05
      const ra = canvas.width / canvas.height, z = zoom * S.zoom * (1 + .1 * Math.min(1, scrollY / innerHeight)), half = Math.min(1, ra / A) / z / 2, halfY = Math.min(1, A / ra) / z / 2
      const stops = [focus, ...path], f = q * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(f)), a = stops[Math.max(0, i)], b = stops[i + 1] ?? a, e = ease(f - Math.max(0, i))
      const narrow = ra < 1 ? 0 : 1, at = (s, k) => (narrow ? s[k] : (s[k + 2] ?? s[k])), x = S.cx ?? at(a, 0) + (at(b, 0) - at(a, 0)) * e, y = at(a, 1) + (at(b, 1) - at(a, 1)) * e
      const drift = calm ? 0 : Math.sin(now / 9000) * .012
      const m = .016, c = (v, h) => Math.min(1 - h - m, Math.max(h + m, v))
      S.view = [c(x + drift, half), c(y, halfY), half * 2, halfY * 2]
      if (S.dirty) { S.dirty = false; g.activeTexture(g.TEXTURE1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, mask) }
      g.uniform2f(u('R'), canvas.width, canvas.height); g.uniform2f(u('C'), S.view[0], S.view[1]); g.uniform2f(u('P'), px, py); g.uniform1f(u('Z'), z); g.uniform1f(u('T'), calm ? 4 : now / 1000); g.uniform1f(u('L'), Math.max(S.mood, ease(Math.min(1, Math.max(0, (q - .3) / .55))))); g.uniform1f(u('O'), S.open); g.uniform4fv(u('K'), S.touch)
      g.drawArrays(g.TRIANGLES, 0, 3); if (!drawn++) { canvas.classList.add('ready'); onReady?.() }
    }
    canvas.addEventListener('webglcontextlost', flat)
    requestAnimationFrame(frame); return S
  } }
})()
