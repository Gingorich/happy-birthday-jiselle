const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const rand = n => Math.floor(Math.random() * n);

/* ---------- decorations ---------- */
function drop(icons, seconds = 7) {
  const s = document.createElement('span');
  s.textContent = icons[rand(icons.length)];
  s.style.left = rand(96) + '%';
  s.style.fontSize = 14 + rand(20) + 'px';
  s.style.animationDuration = seconds + Math.random() * 4 + 's';
  $('sky').append(s);
  s.onanimationend = () => s.remove();
}
function firework() {
  const left = 15 + rand(70), top = 10 + rand(50);
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('span');
    s.className = 'boom';
    s.textContent = ['✨','💖','🌸','⭐'][rand(4)];
    s.style.left = left + '%';
    s.style.top = top + '%';
    s.style.setProperty('--x', Math.cos(i / 16 * 6.28) * 130 + 'px');
    s.style.setProperty('--y', Math.sin(i / 16 * 6.28) * 130 + 'px');
    $('sky').append(s);
    s.onanimationend = () => s.remove();
  }
}
function celebrate() {
  for (let i = 0; i < 60; i++) setTimeout(() => drop(['🌷','🌸','🌺','💗','✨'], 4), i * 60);
  for (let i = 0; i < 6; i++) setTimeout(firework, i * 500);
}
let ambient = ['💗','🌸','✨','⭐'];
setInterval(() => { if (!document.hidden) drop(ambient); }, 700);

/* ---------- page changes ---------- */
function goTo(n) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active', 'show'));
  const page = $('page' + n);
  page.classList.add('active');
  setTimeout(() => page.classList.add('show'), 30);
  [...$('progress').children].forEach((h, i) => h.textContent = i < n ? '💗' : '🤍');
  window.scrollTo(0, 0);
}

/* ---------- page 1: cat shell game ---------- */
function catSVG(fur) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M15 50L18 8L45 28Z M85 50L82 8L55 28Z" fill="${fur}"/>
  <ellipse cx="50" cy="62" rx="42" ry="36" fill="${fur}"/>
  <g class="face" stroke="#5a2d45" stroke-width="3" fill="none" stroke-linecap="round">
  <path d="M28 57q6-9 12 0 M60 57q6-9 12 0 M42 72q4 6 8 0q4 6 8 0 M5 65l18 3 M95 65l-18 3"/></g>
  <circle cx="26" cy="70" r="6" fill="#ff8fb3" opacity=".6"/><circle cx="74" cy="70" r="6" fill="#ff8fb3" opacity=".6"/></svg>`;
}
const cats = ['#fbb4c9', '#fbb4c9', '#fbb4c9'].map((fur, i) => {
  const b = document.createElement('button');
  b.className = 'cat';
  b.setAttribute('aria-label', 'Choose this cat');
  b.innerHTML = '<span class="treat">🐟</span>' + catSVG(fur);
  b.slot = i;
  b.style.left = i * 33.33 + '%';
  b.disabled = true;
  b.onclick = () => pick(b);
  $('table').append(b);
  return b;
});
let hiding, misses = 0;
const say = text => $('gameMsg').textContent = text;

async function shuffle() {
  cats.forEach(c => { c.disabled = true; c.classList.remove('lift', 'sad'); });
  hiding = cats[rand(3)];
  cats.forEach(c => c.querySelector('.treat').style.visibility = c === hiding ? 'visible' : 'hidden');
  say('Watch the fishy closely! 👀');
  hiding.classList.add('lift');
  await wait(1300);
  hiding.classList.remove('lift');
  await wait(500);
  say('Shuffle shuffle… 🐾');
  const speed = misses >= 2 ? 750 : 500;   // slower after two misses
  for (let i = 0; i < 6; i++) {
    const a = rand(3), b = (a + 1 + rand(2)) % 3;
    [cats[a].slot, cats[b].slot] = [cats[b].slot, cats[a].slot];
    [cats[a], cats[b]].forEach(c => c.style.left = c.slot * 33.33 + '%');
    cats[a].classList.add('arc');
    swoosh();
    await wait(speed);
    cats[a].classList.remove('arc');
  }
  say('Which kitty has the fish? Tap one!');
  cats.forEach(c => c.disabled = false);
}
async function pick(cat) {
  cats.forEach(c => c.disabled = true);
  cat.classList.add('lift');
  await wait(500);
  if (cat === hiding) {
    cat.classList.add('happy');
    jingle([523, 659, 784, 1047]);
    say('YAYYYY! You found it, my baby! 🥳💕');
    $('toPage2').classList.remove('hidden');
    celebrate();
  } else {
    misses++;
    cat.classList.add('sad');
    jingle([330, 277, 220], .2);
    say('Wrong! BLEH! 😝');
    await wait(1800);
    shuffle();
  }
}
$('startBtn').onclick = () => { $('startBtn').classList.add('hidden'); shuffle(); };
$('toPage2').onclick = () => goTo(2);

/* ---------- page 2: audio player ---------- */
const audio = $('audio'), seek = $('seek');
const time = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function audioFailed() { $('audioError').classList.remove('hidden'); }
audio.querySelector('source').onerror = audioFailed;
audio.onerror = audioFailed;
if (audio.networkState === 3) audioFailed();
const showLength = () => { if (isFinite(audio.duration)) $('total').textContent = time(audio.duration); };
audio.onloadedmetadata = audio.ondurationchange = showLength;
showLength();
$('playBtn').onclick = () => audio.paused ? audio.play().catch(audioFailed) : audio.pause();
function setPlaying(on) {
  $('playBtn').textContent = on ? '❚❚' : '▶';
  $('playBtn').setAttribute('aria-label', on ? 'Pause' : 'Play');
  document.querySelector('.player').classList.toggle('playing', on);
}
audio.onplay = () => setPlaying(true);
audio.onpause = audio.onended = () => setPlaying(false);
audio.ontimeupdate = () => {
  seek.value = audio.currentTime / audio.duration * 100 || 0;
  $('now').textContent = time(audio.currentTime);
};
seek.oninput = () => { if (isFinite(audio.duration)) audio.currentTime = seek.value / 100 * audio.duration; };
$('toPage3').onclick = () => { audio.pause(); goTo(3); };

/* ---------- page 3: question ---------- */
const card = document.querySelector('.card');
$('quiz').onsubmit = e => {
  e.preventDefault();
  if ($('answer').value.trim().toLowerCase() === 'jorich') {
    goTo(4);
    playVideo('assets/video-1.mp4', startRatPage);
    celebrate();
    jingle([523, 659, 784, 659, 784, 1047]);
  } else {
    jingle([330, 277, 220], .2);
    $('quizMsg').textContent = 'Huhays! Wrong answer! HAHAHA 😭';
    card.classList.remove('oops');
    void card.offsetWidth;   // restarts the shake
    card.classList.add('oops');
    $('answer').select();
  }
};

/* ---------- final letter ---------- */
$('openLetter').onclick = async () => {
  $('openLetter').disabled = true;
  ambient = ['🌷','🌸','💗','💕','✨'];
  goTo(9);
  tune = finale;
  step = 0;
  await wait(900);
  $('envelope').classList.add('open');
  await wait(1300);
  $('envelope').classList.add('hidden');
  $('letter').classList.remove('hidden');
  celebrate();
  await wait(1200);
  for (const word of ['I', 'Love', 'You', 'So', 'Much', 'My', 'Baby!']) {
    const p = document.createElement('p');
    p.className = 'reveal';
    p.textContent = word;
    $('lines').append(p);
    await wait(50);
    p.classList.add('on');
    jingle([523 + $('lines').children.length * 70]);
    await wait(900);
  }
  await wait(600);
  $('greeting').classList.add('on');
  jingle([523, 523, 587, 659, 784, 1047, 1319], .16);
  celebrate();
  await wait(1500);
  $('sign').classList.add('on');
  setInterval(() => { if (!document.hidden) firework(); }, 2500);
};

/* ---------- music and sound effects (made by the browser, no files needed) ---------- */
let ac, musicVol, step = 0, nextTime = 0, muted = false;
// Notes are frequencies in Hz; 0 is a short rest.
const gentle = [523, 659, 784, 659, 880, 784, 659, 0, 587, 698, 880, 698, 784, 659, 523, 0];
const finale = [784, 988, 1175, 1319, 1175, 988, 784, 988, 880, 1047, 1319, 1047, 1175, 988, 784, 0];
let tune = gentle;

function note(freq, at, length, volume, out, type = 'sine') {
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(volume, at + .02);
  g.gain.exponentialRampToValueAtTime(.001, at + length);
  osc.connect(g).connect(out);
  osc.start(at);
  osc.stop(at + length);
}
function startSound() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (ac) { ac.resume(); return; }
  ac = new Ctx();
  musicVol = ac.createGain();
  musicVol.connect(ac.destination);
  setMusic();
  setInterval(() => {
    if (ac.state !== 'running') return;
    if (nextTime < ac.currentTime) nextTime = ac.currentTime + .05;
    while (nextTime < ac.currentTime + .4) {
      const f = tune[step % tune.length];
      if (f) note(f, nextTime, .6, .07, musicVol, 'triangle');
      if (step % 4 === 0) note([131, 175, 147, 196][step / 4 % 4], nextTime, 1.4, .09, musicVol);
      if (tune === finale && f) note(f / 2, nextTime, .8, .05, musicVol);
      nextTime += .34;
      step++;
    }
  }, 150);
}
// Background music goes silent while your voice message plays.
function setMusic() {
  if (ac) musicVol.gain.setTargetAtTime(muted || !audio.paused || !video.paused ? 0 : 1, ac.currentTime, .2);
}
function jingle(freqs, gap = .11) {
  if (!ac || muted) return;
  freqs.forEach((f, i) => note(f, ac.currentTime + .05 + i * gap, .4, .15, ac.destination));
}
function swoosh() {
  if (!ac || muted) return;
  const t = ac.currentTime, osc = ac.createOscillator(), g = ac.createGain();
  osc.frequency.setValueAtTime(250, t);
  osc.frequency.exponentialRampToValueAtTime(900, t + .3);
  g.gain.setValueAtTime(.12, t);
  g.gain.exponentialRampToValueAtTime(.001, t + .35);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + .35);
}
['play', 'pause', 'ended'].forEach(e => audio.addEventListener(e, setMusic));

const muteBtn = document.createElement('button');
muteBtn.textContent = '🔊';
muteBtn.setAttribute('aria-label', 'Mute or unmute music');
muteBtn.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:6;padding:10px 14px;margin:0';
muteBtn.onclick = () => {
  muted = !muted;
  muteBtn.textContent = muted ? '🔇' : '🔊';
  setMusic();
};
document.body.append(muteBtn);

// Every button makes the same cute pop. Sound starts on her first tap.
document.addEventListener('click', e => {
  if (!e.target.closest('button')) return;
  startSound();
  jingle([880, 1319], .06);
}, true);
document.addEventListener('visibilitychange', () => {
  if (ac) document.hidden ? ac.suspend() : ac.resume();
});

/* ---------- videos (one player, reused so it may autoplay) ---------- */
const video = $('video');
let afterVideo;
function playVideo(src, next) {
  audio.pause();
  afterVideo = next;
  $('skip').classList.add('hidden');
  $('tapPlay').classList.add('hidden');
  video.src = src;
  video.play().catch(() => { if (!video.error) $('tapPlay').classList.remove('hidden'); });
}
$('tapPlay').onclick = () => { $('tapPlay').classList.add('hidden'); video.play(); };
video.onerror = () => $('skip').classList.remove('hidden');
function finishVideo() { const next = afterVideo; afterVideo = null; if (next) next(); }
video.onended = $('skip').onclick = finishVideo;
['play', 'pause', 'ended'].forEach(e => video.addEventListener(e, setMusic));

/* ---------- page 5: whack the rat ---------- */
let points = 0, ratAt = -1, ratTimer;
const holes = Array.from({ length: 9 }, (_, i) => {
  const b = document.createElement('button');
  b.onclick = () => {
    if (!ratTimer) return;
    const hit = i === ratAt;
    points = Math.max(0, points + (hit ? 1 : -1));
    if (hit) { b.textContent = '💫'; ratAt = -1; }
    jingle(hit ? [784, 1047] : [220]);
    $('score').textContent = `Points: ${points} / 3`;
    if (points === 3) {
      clearInterval(ratTimer);
      ratTimer = null;
      celebrate();
      setTimeout(startMessage2, 1200);
    }
  };
  $('holes').append(b);
  return b;
});
function startRatPage() { goTo(5); }
$('ratStart').onclick = () => {
  $('ratStart').classList.add('hidden');
  ratTimer = setInterval(() => {
    holes.forEach(h => h.textContent = '');
    ratAt = (Math.max(ratAt, 0) + 1 + rand(8)) % 9;
    holes[ratAt].textContent = '🐀';
  }, 650); // lower number = harder
};

/* ---------- page 6: second voice message ---------- */
function startMessage2() {
  $('slot2').append(document.querySelector('.player'));
  $('audioError').classList.add('hidden');
  audio.querySelector('source').src = 'assets/jiselle-birthday-message-2.mp3';
  $('total').textContent = $('now').textContent = '0:00';
  seek.value = 0;
  audio.load();
  goTo(6);
}
$('toRace').onclick = () => { audio.pause(); goTo(7); };

/* ---------- page 7: traffic racer ---------- */
const TIME_SCALE = 3; // 1 = real time (about 4.6 minutes), 3 = about 1.5 minutes
const road = $('road'), ctx = road.getContext('2d'), keys = {};
let km, speed, lane, x, traffic, gap, last, racing = false, saved = 0;
function steer(k) { if (k === 'left') lane = Math.max(0, lane - 1); if (k === 'right') lane = Math.min(2, lane + 1); }
document.querySelectorAll('#pad button').forEach(b => {
  const k = b.dataset.k;
  b.onpointerdown = () => { keys[k] = true; steer(k); };
  b.onpointerup = b.onpointerleave = b.onpointercancel = () => keys[k] = false;
});
const keyNames = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'gas', ArrowDown: 'brake' };
addEventListener('keydown', e => { const k = keyNames[e.key]; if (racing && k) { e.preventDefault(); keys[k] = true; if (!e.repeat) steer(k); } });
addEventListener('keyup', e => keys[keyNames[e.key]] = false);
function vehicle(cx, y, w, h, color) {
  ctx.fillStyle = '#333';
  ctx.fillRect(cx - w / 2 - 3, y + 6, w + 6, 12);
  ctx.fillRect(cx - w / 2 - 3, y + h - 18, w + 6, 12);
  ctx.fillStyle = color;
  ctx.fillRect(cx - w / 2, y, w, h);
  ctx.fillStyle = '#dff4ff';
  ctx.fillRect(cx - w / 2 + 3, y + 10, w - 6, 12);
}
const kinds = [[48, 70, '#8f6bd8'], [56, 125, '#f08a3c'], [22, 48, '#2b9c8f']]; // car, truck, motorcycle
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05);
  last = now;
  speed += (keys.gas ? 60 : keys.brake ? -110 : -8) * dt;
  speed = Math.max(60, Math.min(130, speed));
  km += speed / 3600 * dt * TIME_SCALE;
  const move = (speed - 40) * 3.2 * dt;
  x += (50 + lane * 100 - x) * Math.min(1, dt * 14);
  gap -= move;
  if (gap <= 0) {
    const free = rand(3);
    [0, 1, 2].filter(l => l !== free).forEach((l, i) => {
      if (i && Math.random() < .35) return;
      const [w, h, c] = kinds[rand(3)];
      traffic.push({ x: 50 + l * 100, y: -h, w, h, c });
    });
    gap = 260;
  }
  ctx.fillStyle = '#6d6478';
  ctx.fillRect(0, 0, 300, 420);
  ctx.fillStyle = '#fff';
  for (let y = (km * 9000) % 60 - 60; y < 420; y += 60) { ctx.fillRect(98, y, 4, 30); ctx.fillRect(198, y, 4, 30); }
  let crash = false;
  traffic.forEach(t => {
    t.y += move;
    vehicle(t.x, t.y, t.w, t.h, t.c);
    if (Math.abs(t.x - x) < (t.w + 40) / 2 - 4 && t.y + t.h > 335 && t.y < 405) crash = true;
  });
  traffic = traffic.filter(t => t.y < 420);
  vehicle(x, 330, 44, 76, '#e8437f');
  $('hud').textContent = `${Math.min(km, 10).toFixed(2)} / 10 km · ${Math.round(speed)} km/h`;
  if (km >= 10) { racing = false; celebrate(); setTimeout(typeMessage, 1500); return; }
  if (crash) {
    racing = false;
    saved = Math.floor(km / 2) * 2;
    jingle([330, 220, 165], .15);
    $('hud').textContent = `Crash! 💥 Restart from ${saved} km`;
    $('raceStart').textContent = 'Try again';
    $('raceStart').classList.remove('hidden');
    return;
  }
  requestAnimationFrame(frame);
}
$('raceStart').onclick = () => {
  $('raceStart').classList.add('hidden');
  km = saved; speed = 80; lane = 1; x = 150; traffic = []; gap = 120;
  racing = true;
  last = performance.now();
  requestAnimationFrame(frame);
};

/* ---------- typewriter message ---------- */
const letterText = `“That is life. Sometimes it feels easy, and sometimes you feel like giving up. But let me tell you, that is only a small taste of what life really is: a game.

Life is a game of hearts and a game of the mind, where you can win and where you can lose. But I promise you this: we can play it together. Whether we win or lose, we do it together.

I want you to know that I am so proud of you, my girlfriend. I can’t wait to see our future: you and me on a happy sunset, watching it together in silence.

For now, let’s keep playing the game.”

“In every game life gives us, I will always choose you.” 💗`;
async function typeMessage() {
  $('raceBox').classList.add('hidden');
  $('typed').classList.remove('hidden');
  window.scrollTo(0, 0);
  for (const ch of letterText) {
    $('typed').textContent += ch;
    await wait('.?!:'.includes(ch) ? 450 : ch === ',' ? 220 : 55);
  }
  await wait(5000);
  $('slot8').append($('videoBox'));
  goTo(8);
  playVideo('assets/video-2.mp4', incursion);
}

/* ---------- page 8: incursion ---------- */
async function incursion() {
  $('videoBox').classList.add('hidden');
  $('incursion').classList.remove('hidden');
  jingle([110, 123, 139, 156, 175, 196, 220, 247], .35);
  await wait(3200);
  document.body.classList.add('orange');
  document.querySelectorAll('.earth').forEach(e => e.classList.add('hidden'));
  ambient = ['🔥', '✨', '🧡'];
  for (let i = 0; i < 5; i++) setTimeout(firework, i * 200);
  jingle([523, 659, 784, 1047, 1319], .12);
  $('boomText').classList.add('on');
  await wait(3000);
  $('openLetter').classList.remove('hidden');
}

// For testing: add ?page=5, 6 or 7 to the end of your link to jump there.
const jump = new URLSearchParams(location.search).get('page');
if (jump === '5') goTo(5);
if (jump === '6') startMessage2();
if (jump === '7') goTo(7);
