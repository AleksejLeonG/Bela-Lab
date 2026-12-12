# Bela Lab desktop

The desktop application uses the existing Python engine with pywebview and Windows WebView2. The frontend is a local React and TypeScript application with dedicated Play, Review and Library workspaces. It has no address bar, browser tabs, hosted service or paid API. Responsive mobile layouts share the same UI. This Windows build is not an Android or iOS package.

## Open the app

Download **[Bela Lab 1.1.0 Setup](https://github.com/AleksejLeonG/Bela-Lab/releases/download/v1.1.0/Bela-Lab-1.1.0-Windows-x64-Setup.exe)** and run it. The per-user wizard creates a Start menu shortcut and a Windows uninstall entry.

Use the **Bela Lab** desktop or Start menu shortcut, or `START_BELA.cmd` in the project root. The installed application contains Python and its required libraries. Windows WebView2 must be available (it is present on the development computer).

- Application: `%LOCALAPPDATA%/Programs/Bela Lab/Bela Lab.exe`
- Games and analysis: `%LOCALAPPDATA%/Bela Lab/saves/dashboard`
- Display preferences: `%LOCALAPPDATA%/Bela Lab/webview`
- Startup diagnostics: `%LOCALAPPDATA%/Bela Lab/desktop.log`

Setup keeps the desktop app's existing matches, notes, and preferences. The desktop app and developer dashboard use separate save folders. The development install script below can import project saves when it first creates the desktop data folder.

To remove the installed app, open **Settings → Apps → Installed apps**, find **Bela Lab**, and choose **Uninstall**. This removes the program and Setup-created shortcut. The separate `%LOCALAPPDATA%\Bela Lab` folder remains available for reinstalling or backing up.

Closing the window cancels active analysis and shuts down its loopback server. Opening the app twice focuses the existing window. Nothing needs to be started in a terminal. The loopback port is 18766, separate from the developer dashboard on 8766. Downloads use the native WebView download flow. Saves are outside the installation so replacing the executable does not replace games.

## Build and install from this checkout

The compiled UI is included in the repository. After editing the frontend,
run `npm ci`, `npm test` and `npm run build` in `app/frontend` before packaging.
The desktop app loads the bundle from Python's local server. Node.js is
only required for frontend development. See the [frontend guide](../app/frontend/README.md).

From PowerShell in the project root:

```powershell
python -m venv app/.venv
app/.venv/Scripts/python.exe -m pip install -r app/requirements-desktop.txt
app/.venv/Scripts/python.exe -m PyInstaller --noconfirm app/BelaLab.spec
powershell -ExecutionPolicy Bypass -File app/tools/install_desktop.ps1
```

The icon is tracked in `app/assets/bela-lab.ico`. The spec bundles the frontend, the illustrated Hungarian deck and vector card assets, the in-app legal documents, the rules and a demo. The build goes to ignored `dist/Bela Lab/`. Close an installed Bela Lab before updating. No administrator account is needed.

## Package version 1.1.0

Build the executable first using the Windows x64 release environment. The
1.1.0 notices correspond to the bundled CPython 3.12.14 runtime and its
native libraries. Recheck them whenever the Python or WebView2 SDK build changes.

```powershell
app/.venv/Scripts/python.exe app/tools/package_windows_release.py
```

This creates `dist/Bela-Lab-1.1.0-Windows-x64.zip` and its `.zip.sha256` file.
The ZIP includes setup and removal instructions, legal documents, and the
third-party licence files. Extract it and open **Bela Lab.exe**. This portable
package is unsigned and uses the WebView2 Evergreen runtime already installed
on the computer.

To build the Setup wizard, install [Inno Setup 6](https://jrsoftware.org/inno-setup/downloads)
and compile the verified ZIP payload.

```powershell
.\app\tools\build_windows_installer.ps1 -ReleaseZip dist/Bela-Lab-1.1.0-Windows-x64.zip
```

Pass `-Compiler` with the path to `ISCC.exe` if it is outside the usual locations.
The command writes the versioned **Setup.exe** and checksum under `dist/`.
Verify Start menu launch and uninstallation with an isolated program folder,
and verify that saved data survives. Publish the Setup and its checksum as
the primary GitHub release assets, alongside the portable ZIP and its checksum.

For source development, run `app/.venv/Scripts/python.exe app/desktop.py`. For the browser-based development dashboard, run `python app/run.py`. Existing text and simulation commands remain available through `app/run.py`.

## App workspaces

- **Play** shows the score and trump above the table. Your hand, turn prompt and advice appear together. The percentage under a legal card shows an estimated outcome for the deal or, near the finish, the match. The label above your hand identifies the outcome.
- **Coach** compares cards and explains the ranking. Open **Compare estimates** for detailed statistics. Use **Think longer** to request a deeper simulation when available.
- **Review** replays saved decisions and supports alternate lines, comparisons and notes.
- **Library** lists resumable matches and supports archive import.
- **Settings** controls language, appearance, card art, suit names and inline estimates. During play, open the session menu for settings or to start another match.

Use Ctrl+1 for Play, Ctrl+2 for Review, Ctrl+3 for Library and Ctrl+, for Settings. Narrow windows move navigation to the bottom and split the hand into two rows.

## Interface assets

The shared application shell and Bela screens live in `app/frontend/src`. The desktop and development server load the compiled `frontend.js` from `app/src/bela/interfaces/web`. That directory also contains `adriatic.css`, the coastal illustration in `bay.svg` and the club logo in `favicon.svg`. The matching Windows icon lives in `app/assets/bela-lab.ico`.

Suit names are independent of artwork. Settings offers standard names (Hearts, Spades, Diamonds, Clubs / Herc, Pik, Karo, Tref) or traditional Hungarian names. This preference applies to setup, live play, advice and review.
