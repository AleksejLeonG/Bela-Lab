"""Run the browser regressions against isolated local Python servers."""

from dataclasses import replace
import os
from pathlib import Path
import subprocess
import sys
import tempfile
from threading import Thread, enumerate as active_threads

APP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(APP / "src"))

from bela.domain.cards import Suit
from bela.gameplay.bot_game import BotGame
from bela.interfaces.dashboard import Dashboard, make_server
from bela.storage.user_storage import load_user_match, save_user_match


def exercise(case: str, language: str = "en", theme: str = "light") -> None:
    sample = APP.parent / "examples" / "player_match.json"
    with tempfile.TemporaryDirectory(prefix="bela-ui-") as directory:
        dashboard = Dashboard(Path(directory), sample)
        if case in {"manual", "workspaces"}:
            match = load_user_match(sample)
            save_user_match(match, dashboard._path(match.id))
            dashboard.match = dashboard.manual_match = match
        elif case in {"bot", "declarations"}:
            game = replace(BotGame.new("Practice table", "simple_v1"), seed=1217)
            game = game.call(Suit.HEARTS).step()
            dashboard._commit_bot(game.step() if case == "bot" else game)

        script = case if case in {"fresh", "workspaces"} else "layout"
        with make_server(dashboard, 0) as server:
            server.daemon_threads = False
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                env = dict(os.environ, BELA_UI_URL=f"http://127.0.0.1:{server.server_port}",
                           BELA_LANG=language, BELA_THEME=theme, BELA_FIXTURE_MODE=case,
                           BELA_HAND_SIZE="8" if case == "bot" else "7")
                subprocess.run(["node", str(APP / "tests" / f"test_ui_{script}.cjs")],
                               env=env, check=True, timeout=180)
            finally:
                server.shutdown()
                thread.join()
                # Idle the local workers before Windows removes their journal directory.
                dashboard.analysis.invalidate()
                dashboard.review_analysis.invalidate()
                for worker in active_threads():
                    if worker.name == "bela-analysis":
                        worker.join(timeout=20)


if __name__ == "__main__":
    for fixture in ("fresh", "workspaces", "manual", "bot"):
        exercise(fixture)
    for locale in ("en", "hr"):
        for appearance in ("light", "dark"):
            exercise("declarations", locale, appearance)
