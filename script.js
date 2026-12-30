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
  $('page2').classList.toggle('playing', on);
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
    card.classList.add('hidden');
    $('congrats').classList.remove('hidden');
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
  goTo(4);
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
  if (ac) musicVol.gain.setTargetAtTime(muted || !audio.paused ? 0 : 1, ac.currentTime, .2);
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
