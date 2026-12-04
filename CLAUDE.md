# Púcas Cards: rules for coding sessions

## Before every push
Run the card text check and push only if it passes:

```bash
node tools/cardfit.js
```

It holds up every Púca card (front and back) and every help and Legend card, with the phone's text at 100%, 115% and 130%, and fails if any text runs off a card. **Any new card (a new batch, a new help card, new story text) must pass it before it goes in.** `tools/pre-push` runs it for you: install it once with `cp tools/pre-push .git/hooks/pre-push`.

Cards are a fixed 240×336. If a phone draws text larger than ours, `fitCards()` in index.html shrinks that card's text blocks until everything fits. Don't make card text longer to fill the space: keep the words short and let the check prove they fit.

## After every release
Push the release to the live branch (`claude/cool-bell-mjlyst`) **and** to `main`, so `main` always matches the live game. Say so in the release report.

```bash
git push -u origin claude/cool-bell-mjlyst
git push origin claude/cool-bell-mjlyst:main
```
