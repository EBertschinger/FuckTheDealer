const $ = id => document.getElementById(id);
const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
let players = [], cards = [], card, dealer = 0, guesser = 1, second = false, audio;

function tone(freqs, type = 'triangle') {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    freqs.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .09;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(.5, t);
      g.gain.exponentialRampToValueAtTime(.001, t + .18);
      o.connect(g).connect(audio.destination);
      o.start(t); o.stop(t + .2);
    });
  } catch (e) {}
}

function drawList() {
  $('list').replaceChildren(...players.map((p, i) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.textContent = 'Remove';
    b.onclick = () => { players.splice(i, 1); drawList(); };
    li.append(p, b);
    return li;
  }));
  $('start').disabled = players.length < 2;
  $('start').textContent = players.length < 2 ? 'Add at least 2 players' : 'Start game';
}
$('add').onsubmit = e => {
  e.preventDefault();
  const n = $('name').value.trim();
  if (n) { players.push(n); $('name').value = ''; drawList(); }
};

const say = t => $('msg').textContent = t;
function turn() { $('who').textContent = `Dealer: ${players[dealer]}, guesser: ${players[guesser]}`; }
function keys(on) { [...$('keys').children].forEach(b => b.disabled = !on); }
function ready() {
  keys(false);
  $('deck').disabled = !cards.length;
  $('shuffle').hidden = cards.length > 0;
}

$('start').onclick = () => {
  dealer = 0; guesser = 1; second = false; cards = [];
  $('card').textContent = ''; $('card').className = 'card';
  $('setup').hidden = true; $('game').hidden = false;
  turn(); ready(); say('Shuffle the deck to begin');
};
$('back').onclick = () => { $('game').hidden = true; $('setup').hidden = false; };

$('shuffle').onclick = () => {
  cards = [];
  for (const s of '♠♥♦♣') RANKS.forEach((r, i) => cards.push({ r, s, v: i + 2 }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  tone([200,260,220,300,240,330], 'square');
  $('card').textContent = ''; $('card').className = 'card';
  ready(); say('Tap the deck to draw');
};

$('deck').onclick = () => {
  card = cards.pop();
  const el = $('card'), small = document.createElement('small');
  el.className = 'card' + ('♥♦'.includes(card.s) ? ' red' : '');
  small.textContent = card.r + card.s;
  el.replaceChildren(small, card.s);
  void el.offsetWidth; el.classList.add('flip');
  tone([500]);
  $('deck').disabled = true;
  keys(true);
  say('Hide the card. Dealer, tap each guess.');
};

function guess(v) {
  const diff = Math.abs(card.v - v);
  if (diff && !second) {
    second = true; tone([300]);
    say(card.v > v ? 'Higher' : 'Lower');
    return;
  }
  if (!diff) {
    say(`Correct! ${players[dealer]}, drink ${second ? 2 : 4} sips`);
    tone([523,659,784,1047]);
    dealer = guesser;
  } else {
    say(`${players[guesser]}, drink ${diff} ${diff > 1 ? 'sips' : 'sip'}`);
    tone([300,230,170], 'sawtooth');
  }
  second = false;
  do { guesser = (guesser + 1) % players.length; } while (guesser === dealer);
  turn();
  ready();
  if (!cards.length) say($('msg').textContent + '. Deck empty, shuffle again.');
}

RANKS.forEach((r, i) => {
  const b = document.createElement('button');
  b.textContent = r;
  b.onclick = () => guess(i + 2);
  $('keys').append(b);
});
