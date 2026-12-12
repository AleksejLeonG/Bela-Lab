// Classic scripts share one scope. Preserve dependency order while each controller
// is ported. Only the active game loads its adapters.
const controllers = [
  "locale.js",
  "i18n.js",
  "deck.js",
  "knowledge.js",
  "advice.js",
  "trump.js",
  "predeal.js",
  "review_analysis.js",
  "review_coach.js",
  "review_coach_jobs.js",
  "review_board.js",
  "review_layout.js",
  "review.js",
  "bot_play.js",
  "bot_advice.js",
  "live_scores.js",
  "app.js",
];
export function loadControllers() {
  for (const name of controllers) {
    const script = document.createElement("script");
    script.async = false;
    script.src = "/" + name;
    script.onerror = () => {
      const banner = document.getElementById("error-banner")!;
      banner.hidden = false;
      document.getElementById("error-text")!.textContent =
        "Unable to load " + name + ". Reload the app.";
    };
    document.head.append(script);
  }
}
