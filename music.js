/* The wedding band: a whole song played live in the browser, or your own file when INVITE.music names one.
   INVITE.song = { bpm, root, lead, chords, drums, tune }. tune: "note*beats", bars split by |, r is a rest. Notes are semitones above the root. */
function band(ctx, song, dest) {
  const master = ctx.createDynamicsCompressor(), dry = ctx.createGain(), wet = ctx.createGain(), hall = ctx.createConvolver(), sec = 60 / song.bpm
  master.threshold.value = -16; master.ratio.value = 5; const vol = ctx.createGain(); vol.gain.value = .68; master.connect(vol).connect(dest); dry.connect(master); wet.gain.value = .34; dry.connect(hall).connect(wet).connect(master)
  const len = ctx.sampleRate * 2.2 | 0, ir = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2 } hall.buffer = ir
  const hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); { const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const hz = (n) => song.root * 2 ** (n / 12)
  const gain = (t, pts, out = dry) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); for (const [at, v] of pts) g.gain.linearRampToValueAtTime(Math.max(v, .0001), t + at); g.connect(out); return g }
  const osc = (type, f, t, d, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(t + d); return o }
  const noise = (t, d, type, f, q, v, out = dry) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = hiss; b.type = type; b.frequency.value = f; b.Q.value = q; const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5, d + .02) }
  const thump = (t, a, b, d, v) => { const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(dry); osc('sine', a, t, d, g).frequency.exponentialRampToValueAtTime(b, t + d * .5) }
  const pluck = (n, t, d, v, parts = [1, .5, .34, .2, .12, .07]) => parts.forEach((a, i) => { const f = hz(n) * (i + 1) * (1 + .0004 * i * i); if (f > 9000) return; const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d / (1 + i * .5)); g.connect(dry); osc('sine', f, t, d, g) })
  let before = null
  const reed = (n, t, d, v, bright) => { // shehnai and nadaswaram: a double reed that slides between notes and shakes on the long ones
    const g = gain(t, [[.035, v], [Math.max(.05, d * .7), v * .85], [d, 0]]), body = ctx.createBiquadFilter(), nose = ctx.createBiquadFilter(), top = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), depth = ctx.createGain()
    body.type = nose.type = 'peaking'; body.frequency.value = 1050; body.gain.value = 9; body.Q.value = 1.6; nose.frequency.value = bright ? 2900 : 2400; nose.gain.value = 10; nose.Q.value = 2; top.type = 'lowpass'; top.frequency.value = bright ? 5200 : 4000
    body.connect(nose).connect(top).connect(g); lfo.frequency.value = 5.6; depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(d > .5 ? 22 : 6, t + Math.min(d, .55)); lfo.connect(depth); lfo.start(t); lfo.stop(t + d)
    for (const [type, cents, a] of [['sawtooth', -5, .5], ['sawtooth', 6, .5], ['square', 0, .22]]) { const lv = ctx.createGain(); lv.gain.value = a; lv.connect(body); const o = osc(type, before ?? hz(n) * .94, t, d, lv); o.frequency.exponentialRampToValueAtTime(hz(n), t + (before ? .07 : .05)); o.detune.value = cents; depth.connect(o.detune) }
    before = hz(n) }
  const flute = (n, t, d, v) => { const g = gain(t, [[.07, v], [d * .75, v * .8], [d, 0]]), lfo = ctx.createOscillator(), k = ctx.createGain(); lfo.frequency.value = 5; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(14, t + Math.min(.5, d)); lfo.connect(k); lfo.start(t); lfo.stop(t + d); for (const [m, a] of [[1, 1], [2, .28], [3, .1]]) { const lv = ctx.createGain(); lv.gain.value = a; lv.connect(g); const o = osc('sine', (before ?? hz(n)) * m, t, d, lv); o.frequency.exponentialRampToValueAtTime(hz(n) * m, t + .08); k.connect(o.detune) } noise(t, Math.min(d, .25), 'bandpass', hz(n) * 2, 3, v * .25); before = hz(n) }
  const strings = (notes, t, d, v) => { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; f.connect(gain(t, [[.35, v], [d * .8, v], [d + .25, 0]])); for (const n of notes) for (const c of [-7, 7]) osc('sawtooth', hz(n), t, d + .3, f).detune.value = c }
  const DRUM = { // one letter for each stroke
    D: (t, v) => { thump(t, 118, 52, .34, .95 * v); noise(t, .05, 'lowpass', 700, .5, .35 * v) }, d: (t, v) => thump(t, 100, 58, .2, .5 * v),
    T: (t, v) => { noise(t, .07, 'bandpass', 1900, 1.4, .55 * v); thump(t, 420, 330, .08, .25 * v) }, t: (t, v) => noise(t, .045, 'bandpass', 2300, 1.6, .26 * v),
    N: (t, v) => { thump(t, 392, 385, .22, .3 * v); thump(t, 785, 780, .12, .12 * v); noise(t, .02, 'highpass', 3000, .5, .14 * v) }, G: (t, v) => thump(t, 78, 112, .3, .6 * v),
    C: (t, v) => { for (const k of [0, .011, .023]) noise(t + k, .09, 'bandpass', 1300, .9, .28 * v) }, s: (t, v) => noise(t, .05, 'highpass', 6500, .5, .09 * v), b: (t, v) => noise(t, .16, 'bandpass', 4200, .4, .1 * v),
    K: (t, v) => thump(t, 90, 44, .22, .75 * v), z: (t, v) => { for (const f of [4100, 5300, 6700]) { const g = ctx.createGain(); g.gain.setValueAtTime(.022 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .5); g.connect(dry); osc('sine', f, t, .5, g) } } }
  const LEAD = { shehnai: (n, t, d) => reed(n, t, d, .085), nadaswaram: (n, t, d) => reed(n, t, d, .08, true), flute: (n, t, d) => flute(n, t, d, .3), veena: (n, t, d) => { pluck(n, t, Math.max(1.4, d * 1.6), .3, [1, .75, .6, .35, .25, .16, .1]); if (d >= 2) pluck(n, t + sec * 1.5, 1.2, .16) }, piano: (n, t, d) => { pluck(n, t, Math.max(1.1, d * 1.3), .3); pluck(n + 12, t, .8, .07) }, guitar: (n, t, d) => pluck(n, t, Math.max(1.3, d * 1.4), .32, [1, .6, .3, .22, .1]) }
  const meter = song.meter ?? 4, bars = song.tune.split('|').map((b) => b.trim().split(/\s+/).map((x) => { const [n, d] = x.split('*'); return [n === 'r' ? null : +n, +(d ?? 1)] }))
  return { bars: bars.length, bar: sec * meter, play(k, t) { // plays bar k of the song at time t
    const round = Math.floor(k / bars.length), i = k % bars.length, chord = song.chords[i % song.chords.length], leads = song.lead.split('+'), intro = k < (song.intro ?? 2)
    if (song.drone) for (let q = 0; q < meter; q++) pluck([-5, 0, 0, -12][q % 4] - 12, t + q * sec, 3, .07, [1, .9, .8, .7, .6, .5, .4, .3])
    strings(chord.map((n) => n - 12), t, sec * meter, song.pad ?? .016)
    if (song.bass) song.bass.split('').forEach((c, q, a) => { if (c !== '.') pluck(chord[c === '5' ? 2 : 0] - 24, t + q * sec * meter / a.length, .7, .34, [1, .5, .15]) })
    if (song.strum) song.strum.split('').forEach((c, q, a) => { if (c !== '.') chord.forEach((n, j) => pluck(n, t + q * sec * meter / a.length + j * .014, 1, c === 'x' ? .06 : .035, [1, .5, .25, .1])) })
    const beat = song.drums[(k % 8 === 7 && song.drums.length > 1) ? song.drums.length - 1 : 0].split(' '); if (!intro || song.early) beat.forEach((line) => [...line].forEach((c, q, a) => { const sw = song.swing && q % 2 ? song.swing * sec * meter / a.length : 0; if (c !== '.') DRUM[c](t + q * sec * meter / a.length + sw + Math.random() * .006, (song.drum ?? .7) * (.88 + Math.random() * .2)) }))
    if (!intro) { let at = 0; const j = (k - (song.intro ?? 2)) % bars.length; for (const [n, d] of bars[j]) { if (n !== null) { const who = leads[Math.floor((k - (song.intro ?? 2)) / 8) % leads.length]; LEAD[who](n, t + at * sec, d * sec * (who === 'piano' ? .9 : .98)); if (round && leads.length > 1 && who !== 'flute') pluck(n + 12, t + at * sec, .9, .045) } else before = null; at += d } }
  } }
}
const Music = (() => {
  let ctx, group, timer, audio, playing = false, k = 0, next = 0
  const paint = () => document.querySelectorAll('[data-music]').forEach((b) => { b.classList.toggle('on', playing); b.setAttribute('aria-pressed', playing); b.setAttribute('aria-label', playing ? 'Pause music' : 'Play music') })
  const ahead = () => { while (next < ctx.currentTime + 1.2) { group.play(k++, next); next += group.bar } }
  return {
    play() { if (playing) return; playing = true; paint()
      if (INVITE.music) { audio ??= Object.assign(new Audio(INVITE.music), { loop: true, volume: .7 }); audio.play().catch(() => { playing = false; paint() }); return }
      if (!ctx) { ctx = new AudioContext(); group = band(ctx, INVITE.song, ctx.destination); next = ctx.currentTime + .15 }
      ctx.resume(); ahead(); timer = setInterval(ahead, 300) },
    stop() { playing = false; paint(); clearInterval(timer); audio?.pause(); ctx?.suspend() },
    toggle() { playing ? this.stop() : this.play() } }
})()
