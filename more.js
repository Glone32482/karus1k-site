{
const img = n => `img/c${n}.webp`;
const pick = a => a[Math.floor(Math.random() * a.length)];

// відеодзвінок: очі та «Скинути»
const cam = $('facecam'), irises = cam.querySelectorAll('.iris');
addEventListener('pointermove', e => {
  const r = cam.getBoundingClientRect();
  const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height * .12;
  const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
  irises.forEach(i => i.setAttribute('transform', `translate(${dx / d * 25 * k},${dy / d * 12 * k})`));
}, { passive: true });
const drops = [
  'Скинуто. Вона стала ближче.',
  'Ще ближче. Чути дихання.',
  'Вона вже в коридорі.',
  'Вона знає, де ти сидиш. Візьми слухавку.',
  'Гаразд, відпустила. Але дзвонитиме ще.'
];
let dropped = 0;
$('drop').addEventListener('click', () => {
  sound('boing');
  $('callsay').textContent = drops[dropped];
  dropped = (dropped + 1) % drops.length;
  $('phone').style.setProperty('--zoom', 1 + dropped * .06);
  $('phone').style.setProperty('--near', 1 + dropped * .06);
});

// бійці
const fighters = [
  { n: 833, name: 'Графиня Бант', desc: 'Бант видно з космосу. Прийшла по свічки, залишилась назавжди.', s: [70, 95, 40], spec: 'ляпас бантом з розвороту' },
  { n: 834, name: 'Мім без зарплати', desc: 'Мовчить, бо не заплатили. Моргає азбукою Морзе.', s: [88, 60, 99], spec: 'невидима стіна в обличчя' },
  { n: 835, name: 'Тачкістка', desc: 'Їздить без прав, але з цеглиною.', s: [99, 75, 55], spec: 'таран кросівками вперед' },
  { n: 836, name: 'Супергероїня заднього сидіння', desc: 'Рятує світ, якщо по дорозі.', s: [80, 85, 30], spec: 'закочування очей на 360 градусів' },
  { n: 838, name: 'DJ Їдальня', desc: 'Навушники на шиї, тому скарг не чує.', s: [45, 70, 85], spec: 'бас, від якого скисає компот' },
  { n: 839, name: 'Чипсоїдка', desc: 'Хрумтить у мікрофон. Навмисно.', s: [60, 50, 77], spec: 'хрум критичної сили' },
  { n: 840, name: 'Приборкувачка ведмедів', desc: 'Відкусила вухо шоколадному ведмедю і не шкодує.', s: [92, 66, 20], spec: 'погляд, від якого тане шоколад' },
  { n: 841, name: 'Комбінезон Семпай', desc: 'Має два обличчя, друге на животі.', s: [74, 99, 64], spec: 'укус пузом' },
  { n: 850, name: 'Зірка ефіру', desc: 'Почула сплетню і ось-ось розкаже.', s: [66, 90, 94], spec: 'зіркове «та ви що»' },
  { n: 853, name: 'Кружконосиця', desc: 'Літр чаю, нуль сорому.', s: [85, 80, 58], spec: 'контрольний сьорб' }
];
const statNames = ['Сила стьобу', 'Харизма', 'Хаос'];
let cur = 0;
$('f-stats').innerHTML = statNames.map(s => `<div><dt>${s}</dt><dd></dd></div>`).join('');
$('roster').innerHTML = fighters.map(f => `<button type="button" aria-label="${f.name}"><img src="${img(f.n)}" alt="" loading="lazy"></button>`).join('');
const tiles = [...$('roster').children];
function choose(i, quiet) {
  cur = i;
  const f = fighters[i];
  $('f-img').src = img(f.n);
  $('f-img').alt = f.name;
  $('f-name').textContent = f.name;
  $('f-desc').textContent = f.desc;
  $('f-spec').textContent = f.spec;
  $('f-stats').querySelectorAll('dd').forEach((dd, k) => { dd.style.setProperty('--w', f.s[k] + '%'); dd.setAttribute('aria-label', f.s[k] + ' зі 100'); });
  tiles.forEach((t, k) => t.setAttribute('aria-pressed', k === i));
  if (!quiet) { restart(document.querySelector('.hold'), 'swap'); sound('boing'); setTimeout(() => document.querySelector('.hold').classList.remove('swap'), 460); }
}
tiles.forEach((t, i) => t.addEventListener('click', () => choose(i)));
choose(0, true);
let fightTimer;
$('f-go').addEventListener('click', () => {
  const me = fighters[cur], foe = pick(fighters.filter(f => f !== me));
  $('v1').src = img(me.n); $('v2').src = img(foe.n);
  $('vtext').textContent = 'ПРОТИ';
  $('vres').textContent = `${me.name} і ${foe.name}`;
  $('vclose').style.visibility = 'hidden';
  $('vs').hidden = false;
  sound('bang'); setTimeout(() => sound('bang'), 700); setTimeout(() => sound('rip'), 1500);
  clearTimeout(fightTimer);
  fightTimer = setTimeout(() => {
    $('vtext').textContent = 'НОКАУТ!';
    restart($('vtext'), 'x'); $('vtext').style.animation = 'none'; void $('vtext').offsetWidth; $('vtext').style.animation = '';
    $('vres').textContent = `${me.name} застосовує ${me.spec}. Каріна перемогла Каріну.`;
    $('vclose').style.visibility = 'visible';
    $('vclose').focus({ preventScroll: true });
  }, calm ? 0 : 2300);
});
$('vclose').addEventListener('click', () => { $('vs').hidden = true; $('f-go').focus({ preventScroll: true }); });

// гра
const cv = $('run'), g = cv.getContext('2d'), W = 1120, H = 420, FLOOR = 350;
const cart = new Image(); cart.src = img(835); cart.onload = () => drawGame();
const goofs = ['Гусак переміг', 'Права так і не видали', 'Цеглина полетіла далі без тебе', 'Стрім затримується на одну тачку', 'Каріна каже, що так і планувала'];
let st = 'idle', px, vy, y, speedG, things, cans, over = '', lastT = 0, spawn = 0, wob = 0;
let best = 0;
try { best = +localStorage.getItem('karusik-best') || 0; } catch { /* приватний режим */ }
const showBest = () => { $('g-best').textContent = best ? `Рекорд: ${best} м` : ''; };
showBest();
function reset() { px = 0; vy = 0; y = 0; speedG = 430; things = []; cans = 0; spawn = 1; st = 'run'; lastT = 0; }
function jump() {
  if (st !== 'run') { if (st === 'over' && performance.now() - diedAt < 500) return; reset(); sound('boing'); requestAnimationFrame(loop); return; }
  if (y === 0) { vy = 960; sound('boing'); }
}
let diedAt = 0;
cv.addEventListener('pointerdown', jump);
cv.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) jump(); } });
// пробіл працює і без фокусу, поки гра йде й на екрані
addEventListener('keydown', e => {
  if (e.code !== 'Space' || st !== 'run' || e.target === cv) return;
  const r = cv.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  e.preventDefault();
  if (!e.repeat) jump();
});
// на телефоні видно лише ліву частину полотна
const viewW = () => Math.min(W, cv.clientWidth / cv.clientHeight * H);
function loop(t) {
  if (st !== 'run') return;
  const dt = Math.min(.034, lastT ? (t - lastT) / 1000 : .016); lastT = t;
  px += speedG * dt; speedG += 9 * dt; wob += dt * speedG / 30;
  vy -= 2500 * dt; y = Math.max(0, y + vy * dt); if (y === 0) vy = Math.max(0, vy);
  spawn -= dt;
  if (spawn <= 0) {
    const x = px + viewW() + 80, r = Math.random();
    if (r < .34) things.push({ x, k: 'can', h: 60 + Math.random() * 150 });
    else things.push({ x, k: r < .68 ? 'goose' : r < .86 ? 'brick' : 'stump' });
    spawn = .75 + Math.random() * .8;
  }
  things = things.filter(o => o.x > px - 120 && !o.got);
  const cx = px + 110;
  for (const o of things) {
    if (o.k === 'can') { if (Math.abs(o.x - cx - 40) < 85 && Math.abs(o.h - y - 70) < 90) { o.got = true; cans++; sound('boing'); } }
    else if (o.x > cx - 28 && o.x < cx + 92 && y < (o.k === 'goose' ? 62 : 46)) {
      st = 'over'; over = pick(goofs); diedAt = performance.now(); sound('bang');
      const m = Math.floor(px / 60);
      if (m > best) { best = m; try { localStorage.setItem('karusik-best', m); } catch { /* приватний режим */ } showBest(); }
    }
  }
  $('g-score').textContent = `${Math.floor(px / 60)} м, банок: ${cans}`;
  drawGame();
  if (st === 'run') requestAnimationFrame(loop);
}
function blob(x, yy, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, yy, rx, ry, 0, 0, 7); g.fill(); }
function drawGame() {
  const p = px || 0, yy = y || 0, vw = viewW() || W;
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#5fb6ff'); sky.addColorStop(.8, '#ffe9c4');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  blob(W * .3 + 240, 80, 46, 46, '#ffd92e');
  for (let i = 0; i < 6; i++) { const x = ((i * 260 - p * .12) % 1560 + 1560) % 1560 - 150, cy = 60 + i * 37 % 90; blob(x, cy, 60, 20, '#fff'); blob(x + 34, cy - 14, 38, 22, '#fff'); }
  for (let i = 0; i < 6; i++) { const x = ((i * 300 - p * .3) % 1800 + 1800) % 1800 - 250; blob(x, 350, 230, 110, i % 2 ? '#9fc65a' : '#87b04a'); }
  for (let i = 0; i < 5; i++) { const x = ((i * 420 - p * .55) % 2100 + 2100) % 2100 - 200; blob(x, 322, 58, 44, '#e0b13c'); blob(x, 300, 34, 26, '#efc860'); }
  g.fillStyle = '#b58a52'; g.fillRect(0, FLOOR - 14, W, H);
  g.fillStyle = '#8d8b86'; g.fillRect(0, FLOOR, W, H);
  g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) g.fillRect(((i * 130 - p) % 1560 + 1560) % 1560 - 130, FLOOR + 34, 64, 7);
  g.lineWidth = 4; g.strokeStyle = '#35150f';
  for (const o of things || []) {
    const x = o.x - p;
    if (o.k === 'can') {
      const c = FLOOR - o.h;
      g.fillStyle = '#c9155f'; g.fillRect(x - 18, c - 26, 36, 52); g.strokeRect(x - 18, c - 26, 36, 52);
      g.fillStyle = '#ffd92e'; g.fillRect(x - 18, c - 8, 36, 18); g.fillStyle = '#35150f'; g.font = '700 14px "Fira Sans"'; g.textAlign = 'center'; g.fillText('3 в 1', x, c + 6);
    } else if (o.k === 'goose') {
      const b = Math.sin(wob + o.x) * 4;
      g.fillStyle = '#ff9a1f'; g.fillRect(x - 8, FLOOR - 14, 5, 14); g.fillRect(x + 6, FLOOR - 14, 5, 14);
      blob(x, FLOOR - 30 + b, 36, 22, '#35150f'); blob(x, FLOOR - 30 + b, 32, 18, '#fff');
      g.lineWidth = 18; g.beginPath(); g.moveTo(x - 22, FLOOR - 34 + b); g.lineTo(x - 30, FLOOR - 74 + b); g.stroke();
      g.lineWidth = 11; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#35150f';
      blob(x - 32, FLOOR - 78 + b, 13, 11, '#fff'); blob(x - 36, FLOOR - 81 + b, 3, 3, '#35150f');
      g.fillStyle = '#ff9a1f'; g.beginPath(); g.moveTo(x - 43, FLOOR - 83 + b); g.lineTo(x - 64, FLOOR - 75 + b); g.lineTo(x - 43, FLOOR - 71 + b); g.fill();
    } else if (o.k === 'brick') { g.fillStyle = '#c4512f'; g.fillRect(x - 32, FLOOR - 36, 64, 36); g.strokeRect(x - 32, FLOOR - 36, 64, 36); g.strokeRect(x - 32, FLOOR - 18, 34, 18); }
    else { g.fillStyle = '#7b4a2a'; g.fillRect(x - 24, FLOOR - 42, 48, 42); g.strokeRect(x - 24, FLOOR - 42, 48, 42); blob(x, FLOOR - 42, 26, 9, '#d9a86a'); }
  }
  if (cart.complete && cart.naturalWidth) {
    const h = 200, w = h * cart.naturalWidth / cart.naturalHeight;
    g.save();
    g.translate(110 + w / 2, FLOOR + 12 - yy);
    g.rotate(st === 'over' ? -.7 : yy ? -vy / 5200 : Math.sin(wob) * .025);
    g.drawImage(cart, -w / 2, -h, w, h);
    g.restore();
  }
  if (st !== 'run') {
    g.fillStyle = 'rgba(53,21,15,.6)'; g.fillRect(0, 0, W, H);
    const fs = Math.min(60, vw / 11);
    g.textAlign = 'center'; g.fillStyle = '#ffd92e'; g.font = `${fs}px "Dela Gothic One"`;
    g.fillText(st === 'over' ? over : 'Тисни, щоб поїхати', vw / 2, 200, vw - 40);
    if (st === 'over') { g.fillStyle = '#fff'; g.font = '700 28px "Fira Sans"'; g.fillText('Тисни, щоб поїхати ще раз', vw / 2, 260, vw - 40); }
  }
}
document.fonts && document.fonts.load('40px "Dela Gothic One"', 'Тисни').then(drawGame);
addEventListener('resize', () => { if (st !== 'run') drawGame(); });

// музей
const wall = $('wall');
let dragX = null, startScroll = 0, moved = 0;
wall.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { dragX = e.clientX; startScroll = wall.scrollLeft; moved = 0; } });
addEventListener('pointermove', e => {
  if (dragX === null) return;
  moved = Math.abs(e.clientX - dragX);
  if (moved > 6) { wall.classList.add('drag'); wall.scrollLeft = startScroll - (e.clientX - dragX); }
});
addEventListener('pointerup', () => { dragX = null; setTimeout(() => wall.classList.remove('drag'), 0); });
wall.addEventListener('dragstart', e => e.preventDefault());
wall.querySelectorAll('.work').forEach(w => w.addEventListener('click', () => {
  if (moved > 6) { moved = 0; return; }
  w.classList.toggle('sold');
  if (w.classList.contains('sold')) sound('bang');
}));

// Каріни з-за краю екрана
const peek = $('peek'), peekImg = peek.querySelector('img'), peekSay = peek.querySelector('span');
const peekers = [
  { n: 849, side: 'bottom', t: 'Ти що там робиш без мене?' },
  { n: 848, side: 'bottom', t: 'Я тут просто лоб провітрюю' },
  { n: 854, side: 'bottom', t: 'Підписався? Я перевірю' },
  { n: 842, side: 'left', t: 'Є щось поїсти?' },
  { n: 845, side: 'left', t: 'Чуєш, маєш сплетню?' },
  { n: 837, side: 'right', t: 'Не оглядайся. Я позаду' }
];
let nextPeek = 0, hideTimer;
function showPeek() {
  if (document.hidden || calm || st === 'run' || !$('vs').hidden || scrollY < innerHeight * .6) { setTimeout(showPeek, 4000); return; }
  const p = peekers[nextPeek++ % peekers.length];
  peek.className = 'peek ' + p.side;
  peek.style.setProperty('--x', 3 + Math.random() * 30 + '%');
  peekImg.onload = () => { void peek.offsetWidth; peek.classList.add('on'); };
  peekImg.src = img(p.n);
  peekSay.textContent = p.t;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(hidePeek, 3400);
}
function hidePeek() { peek.classList.remove('on'); setTimeout(showPeek, 14000); }
peek.addEventListener('click', () => {
  restart(peek, 'boop');
  peekSay.textContent = pick(['Ай!', 'Не тицяй!', 'За тицяння 333 ₴', 'Суд розгляне']);
  sound('boing');
  clearTimeout(hideTimer);
  hideTimer = setTimeout(hidePeek, 900);
});
setTimeout(showPeek, 7000);

// дощ із Карін
const dont = $('dont'), dontText = ['Я ж просила', 'Ну от знову', 'Прибирати будеш ти', 'Не натискати'];
let dontN = 0;
function rain() {
  sound('ufo');
  for (let i = 0; i < (calm ? 0 : 46); i++) {
    const el = document.createElement('img');
    el.src = img(pick(fighters).n); el.alt = '';
    el.style.left = Math.random() * 100 - 5 + '%';
    $('rain').append(el);
    const s = .5 + Math.random() * 1.1, r = Math.random() * 1440 - 720;
    el.animate([{ transform: `translateY(-420px) scale(${s})` }, { transform: `translateY(${innerHeight + 420}px) rotate(${r}deg) scale(${s})` }],
      { duration: 1800 + Math.random() * 1800, delay: Math.random() * 1600, easing: 'ease-in', fill: 'both' }).onfinish = () => el.remove();
  }
}
dont.addEventListener('click', () => { dont.textContent = dontText[dontN++ % dontText.length]; rain(); });
let typed = '';
addEventListener('keydown', e => { typed = (typed + e.key.toLowerCase()).slice(-7); if (typed === 'karus1k') rain(); });
}
