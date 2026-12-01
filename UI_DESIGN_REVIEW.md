# Bela Lab UI design review

28 November 2026 · Current post-fix working tree · Independent walkthrough

**Redesign the Play screen around the decision in the player’s hand.** The illustrated Hungarian deck is the most distinctive part of Bela Lab. On the tested desktop turn, it sits at the bottom of a large table while the explanation of whose turn it is, the suggested move, and the game controls occupy three different edges. Make the cards, turn cue, and first coaching action one group. Give Review its own replay controls and give manual tracking a recorder built for repeated entry.

## What the current build feels like

| Walkthrough | What I saw | Consequence |
| --- | --- | --- |
| First launch | A 1,352 × 775 felt surface contains a small “Take a seat” cluster. “Manual input” is already selected in a separate strip above. Inside the cluster, “Track a real match” is the brightest button. “Try the demo” blends into the felt. | Two sets of choices compete before the player has made one decision. The simplest way to learn the app is the hardest to see. [Welcome screenshot](docs/qa/design-review/welcome.png) |
| First bot turn | At 1440 × 900, the table is 978 × 639, the hand is 740 × 126, and the inspector is 346 × 751. The dark score rail presents both scores, match totals, deal, trick, trump, caller, calling position, and Show declarations. On this turn the inspector gives “Close estimates · no clear recommendation” less prominence than the single card “Hearts J”. | The layout grants permanent space to occasional reference information. The most prominent analytical output implies a stronger preference than the engine established. [Settled advice screenshot](docs/qa/design-review/play-wide.png) |
| Manual tracking | On desktop, choosing a card from the hand and confirming it requires crossing from the table to the Tracking pane. On the phone the enabled interaction lives with the hand, but Cards, Melds, Your turn, Record move, Edit setup, Previous trick, and Table tools cluster below or next to it. | Moving the input closer helped. The remaining friction is finding the one control needed after each card. [Phone tracker screenshot](docs/qa/design-review/track-phone.png) |
| Review | On an opponent’s move, Compare cards opens a sheet. Both analysis buttons are disabled; an explanation directs the viewer to one of their own decisions. At 764 × 601, the sampled replay was 676 px tall. In the wide opening position, the comparison pane was already present alongside a second Compare cards button. | A player can take a detour to learn that the action is unavailable. At small heights the replay competes for space with the controls that advance it. [Opponent comparison screenshot](docs/qa/design-review/compare-phone.png) |
| Library | With two saved matches, “My matches” sits directly over “Match library”. Name, mode, deal count and timestamp are followed by identical Continue and Review actions for both rows. | A returning player still has to remember which game to resume. The sparse screen has room for the most recent session and its progress. |

**Two issues to fix immediately.** In the default light welcome screen, the demo link renders at 14 px in RGB(52, 86, 68) against sampled felt RGB(47, 80, 69), about **1.09 to 1** contrast. Give it a light, underlined treatment and a visible focus indicator. On an opponent’s replay move, expose a direct jump to the next available player decision, or to the preceding decision if that is the only one. Reserve Compare cards for positions where comparison is available. Preserve access to recorded details and notes on every move.

## Proposed screen designs

### Enter or resume a session

Give the entry screen one job. For a new player, show a short fan of the actual deck above **Play with bots**, with **Track a real match** and a visibly underlined **Try the demo** underneath. Use the brand once, in the app header. Remove the separate mode switch from this screen. For a returning player, put **Resume [match name]** first, accompanied by mode, deal number and last-played time. Put the two new-session choices beneath it. Use the current local archive as the source of this state.

### Play at the table

Use one thin app header and a single compact rail at the top of the table. Keep the score and trump visible. Let the score open the full scorebook with match totals, declarations and calling history. Place the three opponents around a centered trick, with room for four face-up cards. Put the turn cue directly over the hand. A small **Coach** action at the hand opens the engine’s interpretation in place. Reserve **New match**, settings and less frequent actions for the session menu. Keep Pause accessible during automated play.

Desktop opening composition, with Coach closed by default:

```text
Bela Lab       Play    Review    Library                 Practice match ▾
┌────────────────────────────────────────────────────────────────────┐
│ Us 0 · Them 0 ▾          Deal 1 · Trick 1          ♥ Hearts   Pause │
│                              Partner                               │
│                                                                    │
│   Left opponent        [ current trick ]         Right opponent    │
│                                                                    │
│               Your lead                              Coach ▸       │
│          [card] [card] [card] [card] [card] [card] [card] [card]   │
└────────────────────────────────────────────────────────────────────┘
```

- Retain the felt, deck art and strong suit colors. Bring the seats closer to the trick on wide displays. Keep the central space open during play, sized to the four played cards and their seat labels. Remove the permanently reserved inspector when Coach is closed.
- Use one turn instruction. For example, “Your lead” or “Follow hearts” appears above the hand. Remove the competing “Your turn” heading and bottom instruction. Indicate the active seat with text and a distinct marker. Preserve card rank/suit names for keyboard and assistive use.
- When estimates overlap, lead the coach with **Several moves are close**. Offer **Compare estimates** for the ranked values, assumptions and uncertainty. When a clear leader exists, pair the named card with its illustration. Keep engine terminology such as Monte Carlo within details. Opening Coach on desktop can add a side panel on demand. On a phone, open a sheet that returns focus to the selected card when it closes.
- At 390 px, the captured eight-card hand wrapped into two rows of four, each card about 53 × 74 px. Treat this as a deliberate two-row hand: keep suit order stable, maintain full readable faces and use the remaining width before enlarging the gap above the cards. At short desktop heights, trim the score rail to one line and collapse historical details before reducing card size.

### Track a real table

Give each turn one transaction. On the player’s own turn, selecting a legal hand card exposes **Record [card]** beside the selection, followed by a compact Undo after confirmation. On another player’s turn, replace the hand action with **Record left opponent’s card**, followed by suit and rank. Keep the chosen suit and rank visible until confirmation. Show the most recent recorded card and actor beside Undo. Allow a keyboard user to repeat the cycle without tabbing back through navigation.

During setup, identify seats as **You**, **Left opponent**, **Partner**, and **Right opponent**, with numbered seats available as secondary details. Preselect the player’s seat on a miniature seating diagram. Show meld entry while declarations are in progress and leave a secondary correction action afterwards. Use the existing validation messages wherever a recorded card conflicts with the game.

### Review the deal

Keep the table and card artwork familiar. Put **Played by [seat] · [card]** beside a single timeline with Previous, Next, current trick/move and **My next decision**. Give the eight tricks visible, selectable segments as they become available. Selecting a segment updates the board in place. Make the difference between the hand *before* the selected move and the recorded card explicit. Keep the transport within the initial viewport at 764 × 601.

At an eligible decision, show a short finding below the timeline and one **Compare moves** action. Let the open comparison host alternatives, ranges, and the option to run a deeper evaluation. Keep notes one action from the selected move. At opponents’ decisions, show what was played and the route to the player’s own decision. Presentation should preserve the distinction between missing evidence, a close result, and a supported preference.

### Library and visual treatment

Use one **Library** heading and place the latest resumable match below it with its score, progress and **Continue**. Below that, use simple rows for other matches. Give completed matches **Review** as their primary action. Place Import at the heading. Keep the list format and the useful mode and date fields.

Use the existing warm paper, green felt, and serif identity. Reserve the serif for the brand and match titles. Use one readable sans serif for prompts, scores and controls. Make the current turn or recorded move the dominant text within each working view. Use 16 px as a starting point for those prompts, 14 px for controls, and 12–13 px for occasional metadata. Use spacing between related groups and a divider only where the task changes. Check the revised hierarchy in both themes.

## Implementation order and sign-off

1. **Correct misleading controls first.** Fix the felt link in the welcome renderer and route opponent decisions to a relevant replay action. In both themes, require at least 4.5 to 1 for the demo link. Verify that every enabled Compare action opens a usable comparison or offers to run one.
2. **Build one complete Play position.** Start with the illustrated opening hand, one compact score rail, the trick area, and turn-local Coach. Use the same structure for calling, declarations and mid-trick play. Open and close the coach without losing the selected card, keyboard focus or current trick.
3. **Adapt Track and Review around their repeated operations.** Retain the existing engine calls and persistence. Test two successive manual entries plus undo, then replay a four-card trick forward and backward. The comparison and next-decision actions must reflect whose hand the engine can evaluate.
4. **Finish entry and Library, then verify the whole journey.** Test first launch → deal → play a card → return and resume → review. At 1440 × 900, 764 × 601 and 390 × 844, compare identical positions before and after. Confirm all legal cards, the turn cue and the next essential action are visible together. At compact heights, verify replay transport also stays visible. Check pointer, touch-sized targets and keyboard focus.
5. **Use a short player trial to judge the redesign.** Ask three people familiar with Bela, without prompting, to start a bot game, name trump and the active seat, make a legal play, record an opponent’s card, and locate one of their own replay decisions. Record wrong turns and hesitations. A practical sign-off target is that all three can do each task independently and can explain an unresolved coach result without naming a supposed winner. This is a proposed trial; no player study was run for this review.

## Inspection scope

Two fresh Edge walkthroughs used isolated sample saves and the revised desktop UI on Git base `61d4a81`. The layout stylesheet’s SHA-256 began `e8bf01833b63`. Checks covered welcome, manual setup, bot calling and declarations, a legal bot-game play, settled advice, demo tracking, replay navigation, the comparison sheet and Library. Window sizes are browser content dimensions. Native window behavior, physical touch and screen readers were outside this pass. The screenshots and measurements document this build; the proposed layouts are design recommendations.
