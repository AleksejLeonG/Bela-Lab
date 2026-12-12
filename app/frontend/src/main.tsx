import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { App, type GameModule } from "./platform/App";
import { bela } from "./games/bela";

const games: GameModule[] = [bela];
const game = games.find((item) => item.id === document.body.dataset.game);
if (!game) throw new Error("Unsupported game");
const app = createRoot(document.body);
flushSync(() => app.render(<App game={game} />));
game.start();
