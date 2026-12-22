const $ = id => document.getElementById(id);
const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
let players = [], cards = [], card, dealer = 0, guesser = 1, second = false, audio;

function ctx() {
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  return audio;
}

// Soft volume curve: quick rise, smooth fade
function play(source, start, length, volume, filter) {
  const g = audio.createGain();
  g.gain.setValueAtTime(.0001, start);
  g.gain.exponentialRampToValueAtTime(volume, start + .04);
  g.gain.exponentialRampToValueAtTime(.0001, start + length);
  (filter ? source.connect(filter) : source).connect(g).connect(audio.destination);
  source.start(start);
  source.stop(start + length);
}

// Bell-like notes: a sine wave plus quieter, shorter overtones
function chime(freqs, gap = .11) {
  try {
    ctx();
    freqs.forEach((f, i) => [[1, .2, .7], [2, .02, .35]].forEach(([mult, vol, len]) => {
      const o = audio.createOscillator();
      o.frequency.value = f * mult;
      play(o, audio.currentTime + i * gap, len, vol);
    }));
  } catch (e) {}
}

// Paper sound: short bursts of filtered noise
function swish(count) {
  try {
    ctx();
    const buffer = audio.createBuffer(1, audio.sampleRate * .2, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    for (let i = 0; i < count; i++) {
      const s = audio.createBufferSource(), f = audio.createBiquadFilter();
      s.buffer = buffer;
      f.type = 'lowpass'; f.frequency.value = 900 + Math.random() * 500;
      play(s, audio.currentTime + i * .055, count > 1 ? .07 : .18, count > 1 ? .4 : .25, f);
    }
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
  chime([262, 330, 262, 392], .13);
  dealer = 0; guesser = 1; second = false; newDeck();
  $('card').textContent = ''; $('card').className = 'card';
  $('setup').hidden = true; $('game').hidden = false;
  turn(); ready(); say('Tap the deck to draw');
};
$('back').onclick = () => { $('game').hidden = true; $('setup').hidden = false; };

function newDeck() {
  cards = [];
  for (const s of '♠♥♦♣') RANKS.forEach((r, i) => cards.push({ r, s, v: i + 2 }));
  if ($('joker').checked) for (let n = 0; n < 2; n++) cards.push({ r: 'Joker', s: '★', v: 0 });
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
}

$('shuffle').onclick = () => {
  newDeck();
  swish(20);
  $('card').textContent = ''; $('card').className = 'card';
  ready(); say('Tap the deck to draw');
};

$('deck').onclick = () => {
  card = cards.pop();
  const el = $('card'), small = document.createElement('small');
  el.className = 'card' + ('♥♦★'.includes(card.s) ? ' red' : '');
  small.textContent = card.v ? card.r + card.s : card.r;
  el.replaceChildren(small, card.s);
  void el.offsetWidth; el.classList.add('flip');
  swish(1);
  $('deck').disabled = true;
  keys(true);
  say('Hide the card. Dealer, tap each guess.');
};

function guess(v) {
  const diff = Math.abs(card.v - v);
  if (card.v && diff && !second) {
    second = true; chime(card.v > v ? [330, 494] : [494, 330], .16);
    say(`The card is ${card.v > v ? 'higher' : 'lower'} than ${RANKS[v - 2]}`);
    [...$('keys').children].forEach((b, i) => b.disabled = card.v > v ? i + 2 <= v : i + 2 >= v);
    return;
  }
  if (!card.v) {
    say(`Joker! ${players[guesser]}, drink ${v * 2} sips`);
    chime([523, 370, 494, 349, 587], .09);
  } else if (!diff) {
    say(`Correct! ${players[dealer]}, drink ${second ? 2 : 4} sips`);
    chime([392,494,587], .14);
    dealer = guesser;
  } else {
    say(`${players[guesser]}, drink ${diff} ${diff > 1 ? 'sips' : 'sip'}`);
    chime([220]);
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
