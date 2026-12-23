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
