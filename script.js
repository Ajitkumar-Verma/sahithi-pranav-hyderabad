/* Hyderabad: velvet curtains part and the candles catch one after another. */
const LIGHTS = [[.227, .595], [.08, .665], [.103, .635], [.126, .665], [.214, .61], [.241, .61], [.177, .89], [.14, .925], [.217, .93], [.265, .755], [.284, .735], [.305, .755], [.332, .665], [.344, .645], [.356, .665], [.399, .65], [.411, .625], [.426, .645], [.614, .665], [.624, .645], [.634, .665], [.764, .66], [.778, .635], [.792, .66], [.783, .775], [.807, .75], [.832, .765], [.837, .9], [.862, .64], [.887, .605], [.905, .655]].map(([x, y], i) => [x, y, i < 9 || i > 26 ? .085 : .05])
const LOOK = `
float depth(vec2 u){ float drape=max(smoothstep(.15,.08,u.x+u.y*.12),smoothstep(.84,.92,u.x)); return max(drape,max(smoothstep(.72,1.,u.y)*.85,smoothstep(.34,.3,u.x)*.55)); }
vec3 paint(vec2 u){ float drape=max(smoothstep(.17,.1,u.x+u.y*.2),smoothstep(.83,.9,u.x-u.y*.05)); vec2 q=flames(u)+breeze(u*vec2(1.,.3),.0013)*drape*smoothstep(.75,.3,u.y);
 float fl=smoothstep(.775,.84,u.y)*smoothstep(.2,.26,u.x)*smoothstep(.8,.74,u.x); q+=vec2(sin(u.y*230.+T*1.1),cos(u.x*70.+T))*.0009*fl; vec3 c=pic(q); float g=glows(u), y=lum(c);
 vec3 cold=c*vec3(.18,.13,.22); float warm=clamp(g*1.5,0.,1.); c=mix(mix(cold,c,smoothstep(.1,1.,O)),c,warm*step(.001,O)); c+=c*g*.42+g*vec3(.10,.035,.006);
 c*=1.+fl*smoothstep(.25,.6,y)*.35*(noise(vec2(u.x*60.,T*2.6))-.5);
 float sky=smoothstep(.02,.07,c.b-c.r)*smoothstep(.62,.3,u.y); c+=sky*(stars(u,90.)*.7+comet(u,11.))*vec3(.8,.88,1.);
 float dots=smoothstep(.4,.5,u.y)*smoothstep(.72,.66,u.y)*smoothstep(.36,.6,y)*step(c.b,c.r); c*=1.+dots*.6*sin(T*2.+noise(u*vec2(150.,75.))*26.);
 return mix(c,c*vec3(1.08,.95,.86)*1.04,L); }
vec3 velvet(float x, float y, float edge, out float a){ float w=edge+.012*sin(y*5.+T*.6)-.10*O*sin(y*3.1)*(1.-O*.4); a=smoothstep(w+.002,w-.002,x); float t=x/max(w,.02); // folds bunch up as the cloth is drawn aside
 float p=t*34.+.8*sin(y*2.2+T*.4+t*5.)+1.4*noise(vec2(t*4.,y*1.6)); float n=cos(p)+.35*cos(p*2.3+1.), h=sin(p)*.5+.5; float light=.5+.5*n; float sheen=pow(1.-abs(sin(p*.5+.6)),3.);
 vec3 c=mix(vec3(.10,.008,.02),vec3(.50,.045,.095),light*light*(.35+.65*h)); c+=sheen*vec3(.42,.10,.13)*.55; c*=.8+.35*noise(vec2(t*230.,y*150.)); c*=1.-.35*y; float d=w-x; float trim=smoothstep(.026,.024,d); float rope=.55+.45*sin(y*260.+d*300.); c=mix(c,mix(vec3(.35,.18,.04),vec3(.98,.78,.38),rope*(.4+.6*light)),trim); return c; }
vec3 over(vec3 c, vec2 s, vec2 u, float ra){ if(O>.995) return c; float lift=.5-.62*O, a, b; float sag=.10*O*pow(s.y,2.); vec3 l=velvet(s.x,s.y,lift+.02-sag*.0,a), r=velvet(1.-s.x,s.y,lift-.001,b); float sh=smoothstep(.09,0.,min(abs(s.x-lift),abs(1.-s.x-lift)))*(1.-max(a,b)); c*=1.-.6*sh; vec2 sp=(s-vec2(.5,.45))*vec2(ra,1.); float spot=.5+.75*exp(-dot(sp,sp)*2.4); c=mix(c,r*spot,b); return mix(c,l*spot,a); }`
lock(); setupPage();
$('#acts').replaceChildren(...INVITE.events.map(e => { const l = document.createElement('li'); l.innerHTML = '<i class="stick" aria-hidden="true"></i><div><h3></h3><p></p></div><time></time>'; $('h3', l).textContent = e.name; $('p', l).textContent = e.line; $('time', l).textContent = eventTime(e); onSee(l, null, .7); return l }));
const letter = $('#letter'); $('.sheet').inert = true; const unseal = () => { if (letter.classList.contains('open')) return; letter.classList.add('open'); $('.sheet').inert = false; $('#wax').tabIndex = -1; Petals.burst($('#wax'), 18) }; $('#wax').onclick = unseal; onSee(letter, () => setTimeout(unseal, 2200), .5);
const coin = $('#coin'); let turn = 0; const flip = by => { turn += by; coin.style.setProperty('--turn', turn + 'deg') }; coin.onclick = () => flip(360 * 2); onSee(coin, () => flip(180 * 5), .6);
Petals.start($('#petals'), ['#ffcf7a', '#ff9d3c', '#ffe3a6'], 'ember');
Scene.start({ canvas: $('#scene'), look: LOOK, focus: [.5, .5, .43], path: [[.5, .5, .16], [.62, .5, .84], [.5, .5, .5]], lights: LIGHTS, zoom: 1.06, vignette: 1.2 }).then(scene => {
  if (!calm) scene.zoom = 1.12; scene.busy = true; let going = false;
  const finish = () => { scene.open = 1; scene.zoom = 1; scene.busy = false; unlock() };
  const raise = async () => { if (going) return; going = true; Music.play(); $('#open').classList.add('go'); await tween(5200, k => { scene.open = k; scene.zoom = 1.12 - .12 * k }); finish() };
  const cord = $('#cord'); let y0 = null; cord.onpointerdown = e => { y0 = e.clientY; cord.setPointerCapture(e.pointerId); cord.style.animation = 'none' }; cord.onpointermove = e => { if (y0 === null || going) return; const d = Math.max(0, Math.min(90, e.clientY - y0)); cord.style.transform = `translateY(${d}px)`; if (d > 60) { cord.style.transform = ''; raise() } }; cord.onpointerup = () => { y0 = null; if (!going) cord.style.transform = '' };
  cord.onclick = raise; $('#skip').onclick = () => { going = true; finish() };
});
