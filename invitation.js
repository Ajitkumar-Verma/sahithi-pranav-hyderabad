const ceremony = new Date('2026-12-04T19:30:00+05:30');
const countdown = document.querySelector('#countdown');
const ended = document.querySelector('#countdown-ended');
const units = [
  ['days', 86400],
  ['hours', 3600],
  ['minutes', 60],
  ['seconds', 1],
].map(([name, size]) => [countdown.querySelector(`[data-unit="${name}"]`), size]);

function updateCountdown() {
  let remaining = Math.max(0, Math.ceil((ceremony - Date.now()) / 1000));
  countdown.hidden = remaining === 0;
  ended.hidden = remaining !== 0;

  for (const [element, size] of units) {
    element.textContent = String(Math.floor(remaining / size)).padStart(2, '0');
    remaining %= size;
  }

  if (!countdown.hidden) window.setTimeout(updateCountdown, 1000);
}

updateCountdown();

const cover = document.querySelector('#cover');
const book = document.querySelector('#invitation-book');
const openButton = cover.querySelector('button');
const heading = document.querySelector('#couple');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.remove('awaiting-scroll');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.02 });

  for (const panel of book.querySelectorAll('[data-reveal]')) {
    panel.classList.add('awaiting-scroll');
    observer.observe(panel);
  }
}

cover.hidden = false;
book.inert = true;
document.documentElement.classList.add('cover-closed');

openButton.addEventListener('click', async () => {
  openButton.disabled = true;
  cover.classList.add('opening');

  if (!reducedMotion.matches && typeof cover.getAnimations === 'function') {
    const animations = cover.getAnimations({ subtree: true });
    await Promise.allSettled(animations.map(animation => animation.finished));
  }

  book.classList.add('invitation-open');
  cover.hidden = true;
  book.inert = false;
  document.documentElement.classList.remove('cover-closed');
  window.scrollTo({ top: 0, behavior: 'instant' });
  heading.focus({ preventScroll: true });
}, { once: true });


function celebrateDate(heart) {
  document.querySelector('#date-cheer').hidden = false;
  if (reducedMotion.matches) return;

  const bounds = heart.getBoundingClientRect();
  const launchY = Math.min(window.innerHeight * .84, Math.max(70, bounds.top + bounds.height / 2));
  const burst = document.createElement('div');
  burst.className = 'celebration-burst';
  burst.setAttribute('aria-hidden', 'true');
  burst.style.setProperty('--launch-y', `${launchY}px`);

  const colors = ['#f4bdac', '#eed190', '#fff0d2', '#cc7d79', '#adc49c'];
  for (const side of ['left', 'right']) {
    const direction = side === 'left' ? 1 : -1;
    for (let index = 0; index < 26; index++) {
      const petal = document.createElement('span');
      const distance = 15 + Math.random() * 46;
      petal.className = `from-${side}`;
      petal.style.setProperty('--mid-x', `${direction * distance * .7}vw`);
      petal.style.setProperty('--end-x', `${direction * distance}vw`);
      petal.style.setProperty('--lift', `-${8 + Math.random() * 31}vh`);
      petal.style.setProperty('--turn', `${direction * (100 + Math.random() * 330)}deg`);
      petal.style.setProperty('--size', `${5 + Math.random() * 8}px`);
      petal.style.setProperty('--color', colors[index % colors.length]);
      petal.style.setProperty('--duration', `${1550 + Math.random() * 650}ms`);
      petal.style.setProperty('--delay', `${Math.random() * 230}ms`);
      burst.append(petal);
    }
  }
  document.body.append(burst);
  window.setTimeout(() => burst.remove(), 2600);
}

const canvas = document.querySelector('#scratch-layer');
const date = document.querySelector('#wedding-date');
const hint = document.querySelector('#scratch-hint');
const revealButton = document.querySelector('#reveal-date');
const scratchStatus = document.querySelector('#scratch-status');
const paint = canvas.getContext('2d', { willReadFrequently: true });

if (paint && typeof Path2D === 'function') {
  const heart = new Path2D('M300 523 C255 469 15 316 15 160 C15 22 191 -28 300 113 C409 -28 585 22 585 160 C585 316 345 469 300 523 Z');
  const finish = paint.createLinearGradient(80, 10, 520, 515);
  finish.addColorStop(0, '#f4d7b6');
  finish.addColorStop(.45, '#ddaa9c');
  finish.addColorStop(.67, '#f6d7bf');
  finish.addColorStop(1, '#cc928b');
  paint.fillStyle = finish;
  paint.fill(heart);

  const samples = [];
  for (let y = 18; y < canvas.height; y += 14) {
    for (let x = 18; x < canvas.width; x += 14) {
      if (!paint.isPointInPath(heart, x, y)) continue;

      samples.push((y * canvas.width + x) * 4 + 3);
      paint.fillStyle = (x + y) % 3 ? '#fff2d285' : '#fff8edb0';
      paint.fillRect(x, y, 2, 2);
    }
  }
  canvas.hidden = false;
  hint.hidden = false;
  revealButton.hidden = false;
  date.setAttribute('aria-hidden', 'true');

  function revealDate() {
    canvas.hidden = true;
    hint.hidden = true;
    date.removeAttribute('aria-hidden');
    revealButton.hidden = true;
    if (document.activeElement === document.body) date.focus({ preventScroll: true });
    scratchStatus.textContent = 'Friday, 4 December 2026';
    celebrateDate(date.parentElement);
  }

  date.tabIndex = -1;
  revealButton.addEventListener('click', () => {
    revealDate();
    date.focus({ preventScroll: true });
  }, { once: true });

  let activePointer = null;
  let previousPoint;
  function scratch(event) {
    const bounds = canvas.getBoundingClientRect();
    const point = {
      x: (event.clientX - bounds.left) * canvas.width / bounds.width,
      y: (event.clientY - bounds.top) * canvas.height / bounds.height,
    };
    hint.hidden = true;
    paint.globalCompositeOperation = 'destination-out';
    paint.lineWidth = 78;
    paint.lineCap = 'round';
    paint.beginPath();
    if (previousPoint) {
      paint.moveTo(previousPoint.x, previousPoint.y);
      paint.lineTo(point.x, point.y);
      paint.stroke();
    }
    paint.beginPath();
    paint.arc(point.x, point.y, 39, 0, Math.PI * 2);
    paint.fill();
    previousPoint = point;
  }

  function checkReveal() {
    const pixels = paint.getImageData(0, 0, canvas.width, canvas.height).data;
    const erased = samples.reduce((count, index) => count + Number(pixels[index] < 64), 0);
    if (erased / samples.length >= .42) revealDate();
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (activePointer !== null || event.button !== 0) return;

    activePointer = event.pointerId;
    canvas.setPointerCapture(activePointer);
    previousPoint = null;
    scratch(event);
  });
  let checkFrame = 0;
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId !== activePointer) return;

    scratch(event);
    if (checkFrame) return;

    checkFrame = requestAnimationFrame(() => {
      checkFrame = 0;
      if (!canvas.hidden) checkReveal();
    });
  });
  canvas.addEventListener('lostpointercapture', () => {
    activePointer = null;
    previousPoint = null;
  });
}
