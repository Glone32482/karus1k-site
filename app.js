const $ = id => document.getElementById(id);
const root = document.documentElement;
const hero = $('hero'), act = $('act'), sachet = $('sachet'), verdict = $('verdict'), stage = $('stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// звук генерується на льоту, лише після дії відвідувача
let ac, muted = false;
function sound(kind) {
  if (muted) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  ac = ac || new Ctx();
  ac.resume();
  const t = ac.currentTime;
  const noise = (dur, vol, freq, at = 0) => {
    const buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    src.connect(f).connect(g).connect(ac.destination); src.start(t + at);
  };
  const tone = (from, to, dur, vol, type = 'sine', at = 0) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t + at);
    o.frequency.exponentialRampToValueAtTime(to, t + at + dur);
    g.gain.setValueAtTime(vol, t + at);
    g.gain.exponentialRampToValueAtTime(.001, t + at + dur);
    o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + dur);
  };
  ({
    rip: () => { noise(.45, .7, 2600); tone(200, 900, .35, .15, 'triangle', .3); },
    bang: () => { tone(160, 38, .35, .7, 'sine', .28); noise(.2, .9, 500, .28); },
    ding: () => { for (let i = 0; i < 9; i++) noise(.04, .25, 1800, i * .09); tone(1568, 1500, .5, .18, 'sine', .9); },
    ufo: () => { for (let i = 0; i < 5; i++) tone(300, 900, .32, .1, 'sine', i * .34); tone(180, 60, .4, .25, 'sawtooth', 2.2); tone(900, 120, .5, .16, 'triangle', 2.9); },
    boing: () => tone(140, 520, .22, .2, 'triangle'),
    talk: () => { for (let i = 0; i < 8; i++) tone(260 + Math.random() * 160, 200, .1, .07, 'square', .5 + i * .16); }
  })[kind]();
}
$('mute').addEventListener('click', () => {
  muted = !muted;
  if (muted && playing) { playing.pause(); stopShake(); }
  $('mute').textContent = muted ? 'Звук: ні' : 'Звук: так';
});

const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

// літери заголовка
const h1 = document.querySelector('h1');
h1.setAttribute('aria-label', h1.textContent.trim());
let n = 0;
h1.innerHTML = h1.textContent.trim().split(' ').map(w =>
  `<span class="w" style="animation:none;white-space:nowrap" aria-hidden="true">${[...w].map(c => `<span style="--i:${n++}">${c}</span>`).join('')}</span>`).join(' ');
h1.querySelectorAll('.w>span').forEach(s => {
  s.addEventListener('pointerenter', () => { if (!s.classList.contains('melt')) s.classList.add('melt'); });
  s.addEventListener('animationend', e => { s.style.animation = ''; if (e.animationName === 'melt') { s.classList.remove('melt'); s.style.animation = 'none'; setTimeout(() => { s.style.animation = ''; s.style.animationName = ''; }, 0); } if (e.animationName === 'drop') s.style.setProperty('--i', 0); });
});

hero.addEventListener('pointermove', e => {
  if (calm || hero.classList.contains('open')) return;
  const r = stage.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  sachet.style.setProperty('--ry', Math.max(-32, Math.min(32, x * 44)) + 'deg');
  sachet.style.setProperty('--rx', Math.max(-24, Math.min(24, -y * 34)) + 'deg');
  sachet.style.setProperty('--sh', x * 90);
});

const verdicts = [
  'Винен у тому, що не стежиш за каналом. Вирок: натиснути «Стежити».',
  'За мовчання в чаті суд призначає три смішнявки.',
  'Виправданий. Але свічку за здоров\'я все одно ставимо за 333 ₴.',
  'За фразу «я потім гляну» вирок: 12 годин стріму без права перемотки.',
  'Капустяний суд визнав тебе Житомирським перекупом. Оскарженню не підлягає.',
  'Сплетню долучено до справи. Деталі на стрімі.',
  'За пікмі-поведінку: громадські роботи на кухні в ефірі.',
  'Суд видаляється пити каву. Засідання триває на Twitch.'
];
let last = -1, talkTimer;

function crumbs(count) {
  if (calm) return;
  const colors = ['#5a2415', '#7b3a1f', '#ffd92e', '#c9155f', '#fff'];
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.className = 'bit';
    bit.style.background = colors[i % 7 < 4 ? i % 2 : i % 5];
    stage.append(bit);
    const x = (Math.random() - .5) * 900, up = -120 - Math.random() * 340, s = .6 + Math.random() * 1.6;
    bit.animate([
      { transform: `translate(0,0) scale(${s})` },
      { transform: `translate(${x * .6}px,${up}px) rotate(200deg) scale(${s})`, offset: .35, easing: 'ease-in' },
      { transform: `translate(${x}px,640px) rotate(700deg) scale(${s})` }
    ], { duration: 1200 + Math.random() * 800, easing: 'ease-out' }).onfinish = () => bit.remove();
  }
}
function say(text) {
  const p = document.createElement('p');
  p.textContent = text;
  verdict.replaceChildren(p);
  stage.classList.add('talk');
  clearTimeout(talkTimer);
  talkTimer = setTimeout(() => stage.classList.remove('talk'), 900 + text.length * 32);
  if (calm) stage.classList.remove('talk');
}
let busy = false;
function tear() {
  if (busy) return;
  busy = true;
  sound('rip');
  sachet.classList.add('ripping');
  setTimeout(() => {
    busy = false;
    hero.classList.add('open');
    sachet.classList.remove('ripping');
    sachet.tabIndex = -1;
    sachet.setAttribute('aria-hidden', 'true');
    if (document.activeElement === sachet) act.focus({ preventScroll: true });
    act.textContent = 'Потрусити капусточкою';
    crumbs(110);
    if (innerWidth <= 860) verdict.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    say('Капустяний суд іде! Потруси капусточкою і дізнайся свій вирок.');
  }, calm ? 0 : 520);
}
// справжні звуки: по черзі капусточка і Петрик
const tracks = [
  { src: 'snd/kapustochka.mp3', boom: 'КАПУСТОЧКА!' },
  { src: 'snd/petrik.mp3', boom: 'ПЕТРИК!' }
].map(t => Object.assign(new Audio(t.src), { preload: 'auto', boom: t.boom }));
let turn = 0, playing = null, shakeTimer;
function stopShake() { stage.classList.remove('shake', 'talk'); }
function bang() {
  let next;
  do next = Math.floor(Math.random() * verdicts.length); while (next === last);
  last = next;
  const track = tracks[turn++ % tracks.length];
  if (playing) { playing.pause(); playing.currentTime = 0; }
  playing = track;
  $('boomtxt').textContent = track.boom;
  const r = stage.getBoundingClientRect();
  root.style.setProperty('--bx', r.left + r.width * (innerWidth > 860 ? .3 : .5) + 'px');
  root.style.setProperty('--by', Math.max(180, Math.min(innerHeight - 180, r.top + r.height * .4)) + 'px');
  if (!calm) { restart(document.body, 'smash'); stage.classList.add('shake'); }
  if (!muted) { track.currentTime = 0; track.play().catch(() => {}); }
  const len = (!muted && isFinite(track.duration) ? track.duration : 1.6) * 1000;
  clearTimeout(shakeTimer);
  shakeTimer = setTimeout(stopShake, len);
  say(verdicts[next]);
  if (!muted) { clearTimeout(talkTimer); talkTimer = setTimeout(stopShake, len); }
  crumbs(40);
  if (innerWidth <= 860) verdict.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
}
tracks.forEach(t => t.addEventListener('ended', () => { if (playing === t) { clearTimeout(shakeTimer); stopShake(); } }));
const press = () => hero.classList.contains('open') ? bang() : tear();
act.addEventListener('click', press);
sachet.addEventListener('click', press);
$('puppet').addEventListener('click', press);

document.querySelectorAll('.tick div').forEach(d => { d.innerHTML += d.innerHTML; });

// розчинення обличчя в чашці
const cup = $('cup'), ctx = cup.getContext('2d'), face = new Image();
let twist = 0, speed = 0, melt = 0, spin = 0, lastA = null, cupRun = false;
const cupSay = $('cupsay');
function drawCup() {
  const R = 220;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#4a1d10';
  ctx.fillRect(0, 0, 440, 440);
  ctx.translate(R, R);
  for (let r = R; r > 0; r -= 4) {
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip();
    ctx.rotate(spin + twist * (1 - r / R) ** 1.4);
    ctx.drawImage(face, -R, -R, 440, 440);
    ctx.restore();
  }
  ctx.globalAlpha = melt * .94;
  ctx.fillStyle = '#6b2f18';
  ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
  ctx.globalAlpha = .25 + melt * .6;
  ctx.strokeStyle = '#f3c9a0'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let a = 0; a < 5; a += .15) {
      const rr = 30 + a * 34, an = a + k * 2.1 + spin * 2 + twist;
      ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function tickCup() {
  twist += speed; speed *= .95;
  melt = Math.max(0, Math.min(1, melt + Math.abs(speed) * .02 - .0035));
  if (Math.abs(speed) < .01) twist *= .97;
  spin = Math.sin(performance.now() / 900) * .06;
  drawCup();
  cupSay.textContent = melt > .9 ? 'Розчинилась без осаду. Зараз випливе.' : melt > .45 ? 'Майже готово, ще трохи!' : melt > .08 ? 'Мішай, мішай, вона не образиться' : 'Помішай Каріну в чашці';
  if (cupRun) requestAnimationFrame(tickCup);
}
face.onload = () => {
  drawCup();
  if (calm) return;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !cupRun) { cupRun = true; requestAnimationFrame(tickCup); }
    else if (!e.isIntersecting) cupRun = false;
  }).observe(cup);
};
face.src = 'img/face.webp';
$('saucer').addEventListener('pointermove', e => {
  const r = cup.getBoundingClientRect();
  const a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
  if (lastA !== null) {
    let d = a - lastA;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    speed = Math.max(-.5, Math.min(.5, speed + d * .16));
  }
  lastA = a;
});
$('saucer').addEventListener('pointerleave', () => { lastA = null; });
const stir = () => { speed = .5; let left = 22; const push = setInterval(() => { speed = .45; if (!--left) clearInterval(push); }, 90); sound('boing'); };
$('stir').addEventListener('click', stir);

// викрадення тарілкою
const sky = $('sky');
let abducting = false;
function abduct() {
  if (abducting) return;
  abducting = true;
  sound('ufo');
  restart(sky, 'abduct');
  $('abd').textContent = 'Викрадаємо';
  setTimeout(() => { sky.classList.remove('abduct'); abducting = false; $('abd').textContent = 'Повернули. Викрасти ще раз'; }, calm ? 0 : 4250);
}
$('abd').addEventListener('click', abduct);
$('ufo').addEventListener('click', abduct);

// чек
const bulk = {
  1: { name: 'Продовжити стрім', total: 1000, cups: 1, sleep: 'ще світить', note: 'Роздрібна ціна. Каріна ще встигне поспати.' },
  12: { name: 'Стрім 12 годин', total: 6000, cups: 5, sleep: 'під питанням', note: 'Удвічі дешевше за годину. Кава не входить у вартість.' },
  24: { name: 'Стрім 24 години', total: 10000, cups: 12, sleep: 'не пробито', note: 'Найвигідніша ціна за годину для всіх, крім Каріни.' }
};
const fmt = v => v.toLocaleString('uk-UA', { maximumFractionDigits: 0 });
function receipt(hours, animate) {
  const b = bulk[hours];
  $('bulk').dataset.h = hours;
  $('r-name').textContent = b.name;
  $('r-sum').textContent = $('r-total').textContent = fmt(b.total);
  $('r-per').textContent = (b.total % hours ? '≈ ' : '') + fmt(b.total / hours);
  $('r-sleep').textContent = b.sleep;
  $('r-note').textContent = b.note;
  $('cups').innerHTML = Array.from({ length: b.cups }, (_, i) => `<i style="--i:${i};--o:${(i * 37) % 17}"></i>`).join('');
  if (animate) { restart($('till'), 'feed'); sound('ding'); }
}
$('pick').addEventListener('change', e => receipt(e.target.value, true));
receipt(document.querySelector('#pick input:checked').value, false);

// DVD-заставка
const dvd = $('dvd'), box = dvd.parentElement;
if (!calm) {
  let x = 30, y = 40, vx = 2.3, vy = 1.9, hue = 0, seen = false;
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(step); }).observe(box);
  function step() {
    const w = box.clientWidth - 120, h = box.clientHeight - 120;
    x += vx; y += vy;
    let hit = false;
    if (x < 0 || x > w) { vx = Math.abs(vx) * (x < 0 ? 1 : -1); hit = true; }
    if (y < 0 || y > h) { vy = Math.abs(vy) * (y < 0 ? 1 : -1); hit = true; }
    if (hit) { const f = [833, 834, 836, 838, 840, 850, 853]; dvd.style.backgroundImage = `url(img/c${f[Math.floor(hue / 60) % 7]}.webp)`; dvd.style.backgroundSize = 'cover'; dvd.style.backgroundColor = '#8be8d0'; hue = (hue + 67) % 360; }
    dvd.style.transform = `translate(${x}px,${y}px) rotate(${x}deg)`;
    if (seen) requestAnimationFrame(step);
  }
  dvd.addEventListener('click', () => { vx *= 1.5; vy *= 1.5; if (Math.abs(vx) > 16) { vx = 2.3; vy = 1.9; } sound('boing'); });
}

// кукі
const cookie = $('cookie'), no = $('no');
let dodges = 0;
addEventListener('scroll', function show() {
  if (scrollY < 900) return;
  cookie.hidden = false;
  removeEventListener('scroll', show);
}, { passive: true });
$('ok').addEventListener('click', () => { cookie.hidden = true; });
no.addEventListener('pointerenter', e => {
  if (e.pointerType !== 'mouse' || dodges >= 5 || calm) return;
  dodges++;
  sound('boing');
  no.style.transform = dodges === 5 ? 'none' : `translate(${60 + Math.random() * 180}px,${-30 - Math.random() * 170}px) rotate(${Math.random() * 50 - 25}deg)`;
  if (dodges === 5) no.textContent = 'Ну добре, тисни';
});
no.addEventListener('click', () => { cookie.hidden = true; });

if (location.hash === '#open') tear();
