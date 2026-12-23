// Each item on the phone: what a screen reader says, and the Flutter code behind it.
const items = [
  ['Photo of Nivin Noushad, image',
    "Image.asset(\n  'nivin.jpg',\n  semanticLabel: 'Photo of Nivin Noushad',\n)"],
  ['Nivin Noushad, heading',
    "Semantics(\n  header: true,\n  child: Text('Nivin Noushad'),\n)"],
  ['Senior software engineer',
    "Text('Senior software engineer')"],
  ['Flutter, 6 years',
    "MergeSemantics(\n  child: Column(children: [\n    Text('Flutter'),\n    Text('6 years'),\n  ]),\n)"],
  ['Screen readers, TalkBack, VoiceOver',
    "MergeSemantics(\n  child: Column(children: [\n    Text('Screen readers'),\n    Text('TalkBack, VoiceOver'),\n  ]),\n)"],
  ['Email Nivin, button',
    "FilledButton(\n  onPressed: sendEmail,\n  child: Text('Email Nivin'),\n)"],
];

const find = (id) => document.getElementById(id);
const parts = document.querySelectorAll('[data-item]');
const voice = find('voice');
let current = 0;
let speaking = false;

function speak() {
  if (!speaking) return;
  speechSynthesis.cancel();
  const words = new SpeechSynthesisUtterance(items[current][0]);
  words.lang = 'en';
  speechSynthesis.speak(words);
}

function show(index) {
  current = (index + items.length) % items.length;
  parts.forEach((part) => part.classList.toggle('on', Number(part.dataset.item) === current));
  find('said').textContent = items[current][0];
  find('code').textContent = items[current][1];
  speak();
}

find('next').addEventListener('click', () => show(current + 1));
find('back').addEventListener('click', () => show(current - 1));
parts.forEach((part) => part.addEventListener('click', () => show(Number(part.dataset.item))));

if ('speechSynthesis' in window) {
  voice.hidden = false;
  voice.addEventListener('click', () => {
    speaking = !speaking;
    voice.setAttribute('aria-pressed', String(speaking));
    if (speaking) speak(); else speechSynthesis.cancel();
  });
}
show(0);

// Light and dark theme, remembered on this device when the browser allows it.
const root = document.documentElement;
const theme = find('theme');
function setTheme(name) {
  root.dataset.theme = name;
  theme.setAttribute('aria-label', name === 'dark' ? 'Use light theme' : 'Use dark theme');
}
setTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
theme.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* Private mode: not remembered. */ }
});

// Phone menu.
const menu = find('menu');
const openButton = find('open');
function setMenu(isOpen) {
  menu.classList.toggle('show', isOpen);
  openButton.setAttribute('aria-expanded', String(isOpen));
}
openButton.addEventListener('click', () => setMenu(!menu.classList.contains('show')));
menu.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('show')) { setMenu(false); openButton.focus(); }
});

// Highlights the section being read.
const links = [...menu.querySelectorAll('a')];
const watcher = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    links.forEach((link) => {
      if (link.hash === `#${target.id}`) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach((link) => watcher.observe(document.querySelector(link.hash)));
