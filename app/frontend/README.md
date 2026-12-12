# Frontend

The same React and TypeScript application runs in the browser and in the Windows WebView. Python serves the compiled bundle, game API, artwork and translations on localhost. A normal checkout can run the app with Python alone.

## Development

From this directory, with Node.js and npm installed, run

```sh
npm ci
npm test
npm run build
```

From the repository root, run `python app/run.py` and open the local address it prints. During development, `npm run watch` in this directory rebuilds the bundle as files change. Refresh the app to load changes. Run the production build again before packaging or committing.

The build type-checks the source with strict TypeScript and uses esbuild to write `../src/bela/interfaces/web/frontend.js`. Include the generated bundle with source changes. The Windows build packages this same file. Edit the sources under `src/`, leaving the generated file to the build command.

### Browser checks

Run `python app/tools/check_frontend.py` from the repository root after building.
Use a Node installation with Playwright and its Chromium browser available.
If installed elsewhere, set `BELA_PLAYWRIGHT` to the Playwright module path and
`BELA_BROWSER` to the Chromium or Edge executable. Each fixture starts a new
server on a free port with temporary match storage. The checks include a
complete bot deal, manual recording and undo, archive round-trip, review notes,
keyboard focus, viewport fit and declaration contrast in both languages and themes.

## Where changes belong

- `src/main.tsx` selects the module that matches the host page's `data-game` and mounts the React tree.
- `src/platform/` contains the shell, navigation, persistent screens, match library, and local API client. A game can check for unsaved changes before accepting a navigation request. Screens stay mounted when hidden.
- `src/games/bela/` owns the deck, seat positions, call and pass controls, melds, hand, score rail, manual entry, replay timeline, notes, settings and tools. Both Play and Review use the same card and trick components.
- `../src/bela/interfaces/web/` still holds the stylesheets, artwork, translations and existing JavaScript controllers. The Bela module loads those controllers in dependency order. Its adapter in `src/games/bela/index.tsx` exposes the UI calls they use. The original controller code still handles session commands, analysis jobs, detailed coach output, event correction and some dialogs. For new UI work, pass typed data and callbacks into a React component. Keep imperative updates outside React-owned content.
- Python remains responsible for game rules, legal moves, inference, simulation, scoring, saves and review data. Keep hidden cards and engine decisions on that side of the API.

## Adding another game

1. Create a module in `src/games/<id>/` implementing `GameModule` from `src/platform/App.tsx`. Supply its Play, Review, menu, setup and tools components. Wrap its play view in `<Screen name="table">`. The shell provides Review and Library containers.
2. Keep rules, actions, card or board data and API translation specific to the game. Use `updateWorkspace` for the navigation labels, saved count and optional navigation guard. Render the shared `Library` with that game's progress formatter and load and review callbacks. The included shell test uses a stand-in game with no Bela code running.
3. Register the module in `src/main.tsx`. Configure the host to select its ID, provide its local endpoints, styles and assets, and segregate its saves. The current Python server serves Bela only. Existing Bela archives keep their original format.
4. Run the frontend tests and build, the repository's Python and JavaScript suites and the browser regressions against isolated storage before packaging.

The current app selects one game at startup. There is no game switcher or additional playable game yet.
