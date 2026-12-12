import type { ComponentProps } from "react";
import { createPortal } from "react-dom";
import type { GameModule } from "../../platform/App";
import { updateWorkspace } from "../../platform/Workspace";
import { Library, type LibraryProps } from "../../platform/Library";
import { request } from "../../platform/api";
import { shell } from "../../platform/regions";
import { display } from "./regions";
import { GameHeader } from "./GameHeader";
import { Play } from "./Play";
import { GameMenu, SessionMenu } from "./GameMenu";
import { Tools } from "./Tools";
import { Dialogs } from "./Dialogs";
import { loadControllers } from "./controllers";
import { Hand, Picker, Table, type HandProps, type PickerProps } from "./Cards";
import { Auction, BotTools, Calls, Melds } from "./Bots";
import { Result, ScoreRail, Welcome } from "./Session";

import { Review } from "./Review";
import type { Replay } from "./reviewModel";

import { showGuidance } from "./Guidance";

// Adapter for the Python-backed event, analysis and save controllers.
// All DOM rendering for these regions belongs to React.
const ui = {
  request,
  guidance: showGuidance,
  manualAdvice: (visible: boolean) =>
    display(
      "bot-controls",
      visible ? (
        <section
          id="bot-live-advice"
          className="bot-live-advice"
          aria-live="polite"
        />
      ) : null,
    ),
  review: (r: Replay) =>
    shell.display(
      "review",
      <Review key={[r.data.match_id, r.dealIndex, r.index].join(":")} r={r} />,
    ),
  reviewMessage: (message: string) =>
    shell.display("review", <p role="status">{message}</p>),
  navigation: updateWorkspace,
  library: ({ t, ...props }: Omit<LibraryProps, "formatProgress">) =>
    shell.display(
      "library",
      <Library
        {...props}
        t={t}
        formatProgress={(p) =>
          p.score
            ? " · " +
              t("Match total") +
              " " +
              p.score.join(" – ") +
              (p.tricks ? " · " + p.tricks + " / 8 " + t("tricks") : "")
            : ""
        }
      />,
    ),
  welcome: (props: ComponentProps<typeof Welcome>) =>
    display("scene", <Welcome {...props} />),
  table: (props: ComponentProps<typeof Table> | null) =>
    display("scene", props ? <Table {...props} /> : null),
  hand: (props: HandProps) => display("my-hand", <Hand {...props} />),
  picker: (target: HTMLElement, props: PickerProps) => {
    const id = target.id;
    if (id === "edit-cards" || id === "meld-cards")
      display(id, createPortal(<Picker {...props} />, target));
    else if (
      id === "setup-picker" ||
      id === "play-picker" ||
      id === "trump-picker"
    )
      display(id, <Picker {...props} />);
    else throw new Error("Missing picker region " + id);
  },
  score: (props: ComponentProps<typeof ScoreRail>) =>
    display("score", <ScoreRail {...props} />),
  result: (props: ComponentProps<typeof Result>) =>
    display("scene", <Result {...props} />),
  auction: (props: ComponentProps<typeof Calls>) => {
    display("scene", <Auction deck={props.deck} bot={props.bot} />);
    display("bot-controls", <Calls {...props} />);
  },
  confirm: (props: ComponentProps<typeof Melds>, onClick: () => void) => {
    display(
      "scene",
      <div className="table-declaration-stage">
        <Melds {...props} />
      </div>,
    );
    display(
      "bot-controls",
      <button
        id="bot-start-play"
        className="button primary full"
        onClick={onClick}
      >
        {props.deck.t("Confirm declarations and play")}
      </button>,
    );
  },
  declarations: (props: ComponentProps<typeof Melds>) =>
    display("declarations-dialog-content", <Melds {...props} dialog />),
  bots: (props: ComponentProps<typeof BotTools> | null) =>
    display("bot-controls", props ? <BotTools {...props} /> : null),
};

export const bela: GameModule = {
  id: "bela",
  title: "Bela Lab",
  Play,
  Review: () => <shell.Slot name="review" />,
  Tools,
  GameHeader,
  GameMenu,
  SessionMenu,
  Dialogs,
  start() {
    Object.assign(window, { BelaUI: ui });
    display(
      "scene",
      <div className="workspace-loading" role="status">
        Loading saved game…
      </div>,
    );
    loadControllers();
  },
};
