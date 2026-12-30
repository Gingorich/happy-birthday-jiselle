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
const cats = ['#f9c77e', '#cdb8f0', '#fbb4c9'].map((fur, i) => {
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
    say('YAYYYY! You found it, my baby! 🥳💕');
    $('toPage2').classList.remove('hidden');
    celebrate();
  } else {
    misses++;
    cat.classList.add('sad');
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
  } else {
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
    await wait(900);
  }
  await wait(600);
  $('greeting').classList.add('on');
  celebrate();
  await wait(1500);
  $('sign').classList.add('on');
  setInterval(() => { if (!document.hidden) firework(); }, 2500);
};
