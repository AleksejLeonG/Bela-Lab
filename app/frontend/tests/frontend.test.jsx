import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup as render } from "react-dom/server";
import { App } from "../src/platform/App";
import { Screen, updateWorkspace } from "../src/platform/Workspace";
import { Library } from "../src/platform/Library";
import { Hand } from "../src/games/bela/Cards";
import { Calls } from "../src/games/bela/Bots";

const noop = () => null;
const text = (value) => value;
const deck = {
  t: text,
  suits: { H: "Hearts", S: "Spades", C: "Clubs", D: "Diamonds" },
  rank: text,
  illustrated: true,
};

test("a second game can use Play, Review and Library without a Bela controller or deck", () => {
  const game = {
    id: "test",
    title: "Test game",
    start: noop,
    Play: () => <Screen name="table">Test board</Screen>,
    Review: () => <p>Test replay</p>,
    Tools: noop,
    GameMenu: noop,
    GameHeader: noop,
    SessionMenu: noop,
    Dialogs: noop,
  };
  for (const view of ["table", "review", "saved"]) {
    updateWorkspace({ view });
    const html = render(<App game={game} />);
    assert.match(html, /Test game/);
    assert.match(html, /Test board/);
    assert.match(html, /Test replay/);
    assert.doesNotMatch(html, /Bela|trump|my-hand|Hungarian/i);
    assert.match(html, new RegExp('id="view-' + view + '" class="view">'));
    assert.equal((html.match(/aria-current="page"/g) ?? []).length, 1);
  }
});

test("Library escapes user labels and excludes finished matches from resume", () => {
  const html = render(
    <Library
      matches={[
        { id: "a", name: "Finished", revision: 1 },
        { id: "b", name: "<svg> & new", revision: 2 },
      ]}
      progress={{
        a: { revision: 1, finished: true },
        b: { revision: 1, finished: true },
      }}
      meta={(text) => text.id}
      load={noop}
      review={noop}
      t={text}
      formatProgress={noop}
    />,
  );
  assert.match(html, /<h2>&lt;svg&gt; &amp; new<\/h2>/);
  assert.doesNotMatch(html, /<svg>/);
  assert.match(html, /class="button primary" data-review-match="a"/);
});

test("Bela hand keeps hidden cards out of the accessible face list", () => {
  const html = render(
    <Hand
      deck={deck}
      cards={["H_7", "H_8", "H_9", "S_7", "S_8", "S_9"]}
      bots
      hidden={2}
      legal={[]}
      canPlay={false}
      pick={noop}
    />,
  );
  assert.equal((html.match(/class="hungarian-face"/g) ?? []).length, 6);
  assert.equal((html.match(/aria-label="Face-down card"/g) ?? []).length, 2);
  assert.equal((html.match(/disabled=""/g) ?? []).length, 6);
});

test("forced dealer call shows advice and disables pass", () => {
  const html = render(
    <Calls
      deck={deck}
      bot={{
        calling_player: 0,
        suggestion: "H",
        forced: true,
        rankings: [{ suit: "H" }],
      }}
    />,
  );
  assert.match(html, /Call Hearts/);
  assert.match(html, /id="bot-pass"[^>]*disabled/);
});

import { summarize, asPercent, chance } from "../src/games/bela/Guidance";

test("the hand explains close plays, forced moves and end-of-match odds", () => {
  const a = {
    card: "H-7",
    rank: 1,
    success_probability: 0.44,
    our_match_win_probability: 0.21,
  };
  const b = {
    card: "H-J",
    rank: 2,
    success_probability: 0.51,
    not_separated_from_leader: true,
  };
  const g = { deck, moves: [a, b], label: text, making: true };
  assert.equal(summarize(g).title, "Several moves are close");
  assert.equal(summarize(g).percentage, "44%–51%");
  assert.equal(summarize({ ...g, forced: a.card }).percentage, undefined);
  assert.equal(
    summarize({ ...g, moves: [a], matchFocused: true }).percentage,
    "21%",
  );
  assert.equal(chance({ ...g, matchFocused: true }, b), null);
  assert.equal(asPercent(0.999), ">99%");
  assert.equal(asPercent(0.001), "<1%");
});
