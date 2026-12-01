# Bela Lab independent QA and UI review

Reviewed on 28 November 2026. The review covers the current 1.0.0 redesign in the working tree, based on commit 61d4a81. Interactive checks used the desktop layout in Microsoft Edge with isolated saves and a copy of the bundled demo.

**Fix first:** A first-time player can create a bot match successfully on disk and still be stuck in the setup dialog. At a 780 × 640 content viewport, manual cards overlap the trick and bot cards start below the window. In light mode, parts of Declarations and Review are nearly unreadable.

**Design verdict:** The Hungarian card artwork, felt and opponent card backs give Bela Lab a recognizable identity. The dashboard feel comes from the layout and information hierarchy. Navigation, page title, mode tabs and a two-line score rail consume height before play begins. The hand and trick compete for fixed space, while empty felt goes unused at wider sizes. On the right, move suggestions, probabilities, score, declarations and history are presented with similar visual weight. Review adds several ways to change position and repeats the analysis verdict. The table should lead during play, with analysis available at the point where a player asks for it.

## Verified defects

### P1 — Fresh bot setup fails after the match has already saved

**Reproduce.** Start with empty app storage, select **Play against bots**, then **New match → Deal cards and start**. The mode switch shows “Cannot read properties of null (reading 'classList')”. The create request returns HTTP 200 and adds a match to Library, but the dialog stays open and the table never shows the hand. Reloading restores the already-created session. Reloading in bot mode before creating a match can also log a render exception.

**Fix.** Give the board a stable hand region. Update only the replaceable board content when entering or leaving the welcome state. The bot renderer currently moves the hand inside the board, then the shared empty-state branch replaces the board's contents and deletes it. Close the dialog and prevent repeat submission once creation succeeds. If rendering fails after the save, present a way to resume that saved match. [Bot hand relocation](app/src/bela/interfaces/web/bot_play.js#L104) · [Empty-state replacement and hand access](app/src/bela/interfaces/web/app.js#L640) · [Hand rendering](app/src/bela/interfaces/web/app.js#L219)

**Accept when.** With empty storage, use both New match entry points and switch Manual → Bots → Manual before starting. Creating one bot match closes setup, deals six visible cards and two face-down cards, and yields one Library entry with zero script errors. Reload resumes that same match. Add a browser check with a genuinely empty fixture, since the existing seeded smoke test bypasses this state.

### P1 — Short windows obscure the live hand and trick

**Reproduce.** Open the bundled demo in Manual input and resize to a 780 × 640 content viewport, close to the desktop app's configured minimum outer window of 780 × 640. The hand and its heading overlap the center trick and seat labels. The overlap also occurs at 390 × 844. In the recorded bot position, the hand cards began at y647 in the 640 px viewport and the page was 885 px tall. The right pane still used 260 px, leaving a 456 px playing surface. [Manual overlap at 780 × 640](docs/qa/app-review/manual-780.png) · [Bot play at 780 × 640](docs/qa/app-review/bots-780.png)

**Fix.** Give the seats and played cards one layout row and the hand another. Replace the absolute hand positioning in Manual and the fixed 490 px bot board at intermediate widths. Use available height as well as width to switch from the persistent side pane to the existing Table tools sheet. Keep manual recording controls easy to reach alongside the hand. Reduce score-strip height before shrinking cards. [Manual hand positioning](app/src/bela/interfaces/web/table-room.css#L177) · [Intermediate-width and compact layouts](app/src/bela/interfaces/web/table-room.css#L255) · [Windows window size](app/src/bela/interfaces/desktop.py#L55)

**Accept when.** At 1440 × 900, 1366 × 768, 1024 × 700 and 780 × 640 content sizes, the score, active seat, played cards and all legal hand cards are visible together at the start of a turn. At 390 × 844, no hand card obscures a seat or trick, and the player can reach Record move without hunting. Add intersection checks for occupied regions in Manual and Bots using 8-, 7- and 5-card hands. Check the shortest actual Windows client area as well.

### P1 — Light-mode declarations and review details are hard to read

**Reproduce.** In light mode, reach Declarations before a bot deal. The cream panel uses pale text for who declared and what they showed. Its heading is about 1.01:1 against the panel, and helper text is about 1.30:1. In Review, the recorded move is 1.10:1 and Add a review note is 1.65:1 on the cream strip. These are foreground/background ratios from the rendered CSS colors. [Declarations capture](docs/qa/app-review/declarations.png) · [Review capture](docs/qa/app-review/review.png)

**Fix.** Assign both background and foreground at each surface. Give declarations either dark felt with felt foregrounds or paper with paper foregrounds. Resolve the specificity conflict on the recorded-move strip so its move, badge and note action use the actual strip's palette. Check the empty-hand message for the same color leak. [Declarations surface](app/src/bela/interfaces/web/desktop.css#L135) · [Felt foreground overrides](app/src/bela/interfaces/web/table-room.css#L157) · [Review strip overrides](app/src/bela/interfaces/web/table-room.css#L227)

**Accept when.** Normal-size informational text and active text controls in the declaration panel, recorded strip and empty states meet 4.5:1 in both themes. Verify actual computed color pairs for English and Croatian, plus a visual check that the winning meld and played card are legible at a glance. [W3C contrast criterion](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

### P2 — Keyboard focus drops during recording and review

**Reproduce.** In the demo on your turn, focus a legal hand card and press Enter. The card is selected, but focus moves to the document body. Submitting a move also leaves focus on the body in the tested position. In Review, focus Next move and press Enter. The next position loads and the same button loses focus, so repeated Enter stops advancing.

**Fix.** Preserve the selected card's focus through hand updates, or move focus deliberately to Record move if that is the intended next step. After recording, focus the next actor's first available picker control. Keep Review timeline controls mounted, or restore focus to the equivalent enabled control after the board rerender. Use the existing status region to announce the change. [Hand replacement and selection](app/src/bela/interfaces/web/app.js#L219) · [Review navigation](app/src/bela/interfaces/web/review.js#L35) · [Review DOM replacement](app/src/bela/interfaces/web/review_board.js#L31)

**Accept when.** With keyboard only, two successive recorded moves can be entered without returning to header navigation. Repeated Enter on Next move advances to the end of the timeline. At the boundary focus lands on a visible enabled control.

### P2 — The first-run screen hides the demo and repeats the same action

**Reproduce.** With fresh storage, Play defaults to Manual input. It shows New match twice, plus an empty hand panel and a footer suggesting a demo. The demo itself sits under Tools → Advanced tools. New match opens a six-card tracking form before the user has played a hand. Opening the demo from that menu on Play also leaves the menu covering the recorder. [Fresh Play capture](docs/qa/app-review/first-run.png)

**Fix.** Use one welcome state with direct actions labeled **Play with bots** and **Track a real match**, plus a visible **Try the demo** link. Have each action open its own workflow directly. Remove the empty hand frame, duplicate New match and save status until a session or draft exists. Close Tools when a demo loads. Resume the last session on later starts. [Current welcome state](app/src/bela/interfaces/web/app.js#L661) · [Demo menu placement](app/src/bela/interfaces/web/app.js#L522)

**Accept when.** From a clean install, a first-time player can identify and reach bot setup, manual setup and the demo in one click each. There is one visible control for each action, and choosing the demo opens an unobstructed table.

## UI changes in implementation order

### 1. Make Play feel like playing cards

- Keep the familiar deck art and felt. Use a single top bar for the app. Put deal, trick, trump and match score in one compact table rail, with calling position and detailed scores available through the rail. During calling, place call/pass next to the hand. Replace the tall calling panel with a short sequence of four seat actions.
- Make **your turn** and the legal cards the strongest cues. In Manual, show either the selectable hand or the opponent's compact rank picker as the immediate input. Keep the active seat, selection and Record move close together. Keep Melds and corrections available without a second “Record a move” tab or a persistent advice promo.
- Make the default bot advice a concise summary with a show-details action. Keep full probability tables, alternate objectives and per-card estimates in that detail view. In the tested opening, a five-row comparison, two sweep percentages and eight groups of figures under the hand compete for attention. If the player enables inline estimates, give both figures a visible label or legend. Their current metric names live in hover titles. [Opening turn capture](docs/qa/app-review/bots-wide.png) · [Per-card estimate markup](app/src/bela/interfaces/web/bot_advice.js#L65)
- Use spacing and a few separators to show grouping. Try 16–24 px between groups and a readable 14–16 px for active controls and turn instructions, then check the result in the short window. Reserve small captions for secondary metadata.

**Done when.** During a normal turn, a player can identify who acts and play or record the legal card from the visible table. Opening and closing analysis keeps that turn and the board in place. Compare the same opening, mid-trick and declarations positions before and after at wide and short sizes.

### 2. Make Review read like a replay

- Combine the deal selector, trick scrubber and previous/next controls in one timeline attached to the table. Keep **Next decision** as the jump between the user's own moves. Put the full move list in its existing tab so the trick timeline, dropdown and four-player strip do not all compete for vertical space.
- Lead the details pane with the recorded card and a single statement about the result. On the captured move, “Opening leads · too close to call”, “Uncertain alternative” and “Engine choice” all describe the same analysis, but the last label reads like a directive. Use **Highest estimate** when confidence does not separate the cards. Keep the confidence range, full comparison and alternative lines one action away. [Review capture](docs/qa/app-review/review.png) · [Review comparison wording](app/src/bela/interfaces/web/review_coach.js#L117)
- At 780 × 640 the comparison pane starts at y943. Offer **Compare cards** beside the selected move as a drawer or sheet at compact sizes, and keep the replay controls within reach. Put Reload review under the match selector's secondary actions and move the global New match action off the Review heading. [Review breakpoint](app/src/bela/interfaces/web/desktop.css#L203)

**Done when.** At 780 × 640 and at 390 × 844, an opening position shows the recorded move and offers a comparison in one action. Advancing the replay keeps the timeline in place. When analysis is unresolved, every visible label communicates that uncertainty consistently.

## Verification and limits

- Exploratory browser QA exercised fresh bot setup and recovery, trump calling, declarations, three user card plays, manual six-to-eight-card setup and archive creation, demo record and undo, archive export and reimport, Library, Review step navigation, and opening the notes form. The review used wide, short desktop and narrow mobile-sized viewports. Screenshots show sample data only.
- Automation results for the current tree were 352 Python tests run with two skips and no failures, 12 JavaScript test scripts passed, and the existing Playwright workspace smoke test passed with a seeded manual match. The smoke test checks page bounds, core preferences, keyboard tabs and unchanged game state. It makes no card plays and checks page overflow only above 1100 px, so it can pass alongside the defects in this report.
- The Windows preview passed its native WebView startup smoke test in separate temporary storage. The changed web assets matched the development files by SHA-256. Interactive checks used Edge and its desktop layout. They did not cover the installed release or the Windows frame, a complete human/bot match, or all analysis, localization and accessibility states.
