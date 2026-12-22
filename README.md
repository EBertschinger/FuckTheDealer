# Guess Right or Drink

A pass-the-phone card drinking game for 2 or more players. It started as an Android school project and was rebuilt as a web game, so it also runs on iPhone.

## How to play

1. Add all players, and start the game. The deck is already shuffled; shuffle again only when it is empty.
2. The dealer draws a card and keeps it hidden from the guesser.
3. The guesser names a value (2 to Ace) and the dealer taps it.
   - Right on the first try: the dealer drinks 4 sips.
   - Wrong: the dealer says "higher" or "lower", and the guesser tries once more.
   - Right on the second try: the dealer drinks 2 sips.
   - Wrong again: the guesser drinks the difference between the guess and the card.
4. The next player who isn't the dealer becomes the guesser.
5. Whoever guesses a card correctly becomes the new dealer.

## Joker mode

Choose **Joker** before starting to add two jokers. If the card is a joker, the guesser drinks double the value of their first guess (J = 11, Q = 12, K = 13, A = 14), and the next player guesses. The dealer stays.

## Run it

Open `index.html` in a browser, or host the files with GitHub Pages: **Settings → Pages → Deploy from a branch → main / (root)**.

On iPhone, open the link in Safari and tap **Share → Add to Home Screen**.

## Files

- `index.html`: page structure
- `style.css`: design
- `game.js`: game logic and sounds

Built with plain HTML, CSS and JavaScript.

Please drink responsibly. Water or soft drinks work just as well.
