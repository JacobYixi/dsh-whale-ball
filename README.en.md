# Whale-tail Ball · dsh-whale-ball

A small ball on your Windows desktop: click it and you are talking in your current DSH session.

It is not a separate chat client — the ball runs the very DSH session you are already using, so model, permissions, reasoning effort, approval cards and balance all come from DSH itself. **Closing the ball does not interrupt a task; only closing DSH makes it disappear.**

This document describes **1.1.3**, a **DSH 0.3.0 compatibility update** (entry authentication, question/approval bridges and panel session tracking fixes for the new DSH).

![The ball on the desktop](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/ball.png)

The expanded panel (rendered with the real styles; the conversation is a sample, not a real session):

| Light | Dark (Midnight skin) |
| --- | --- |
| ![Panel](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/panel-light.png) | ![Dark panel](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/panel-dark.png) |

## Demo video

![Continue that conversation in the small window](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/demo.gif)

[Watch the video on Bilibili](https://b23.tv/A22s9eY)

[<img src="https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/cover.png" width="720" alt="Video cover">](https://b23.tv/A22s9eY)

## Relationship to upstream (please read)

This is a **fork of [han8421/dsh-desktop-ball](https://github.com/han8421/dsh-desktop-ball) 0.19.0**, with appearance and interaction work on top. Upstream is MIT licensed; this project keeps the full upstream copyright notice (see `LICENSE`) and states the modification here.

- Upstream author: **han8421**
- The change list is in “What this fork changes” below
- Package name, plugin id, route prefixes and data directory are all renamed to `dsh-whale-ball` / `whale-ball`, so it **does not overwrite upstream** (they can coexist, see “Known limitations”)

## Requirements

- **Windows 10 1809+ / Windows 11** (the native half uses WinForms + WebView2 + PowerShell; on other platforms it will simply fail)
- **WebView2 runtime** (bundled on Windows 11; on Windows 10 install the [Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) if missing)
- **DSH 0.2.1-rc.2 and above (0.3.0 supported)** (the `engines.dsh` range)

## Install

Once installed the ball appears when DSH starts, and remembers where you put it.

**Option 1: plugin marketplace** (once listed)
In DSH open Plugins → Discover and search for “鲸尾悬浮球” or `dsh-whale-ball`.

**Option 2: install the package**

```powershell
# inside your DSH profile directory (adjust the path to your setup)
cd "$env:USERPROFILE\.dsh\profiles\desktop"
npm install dsh-whale-ball
```

Then add `dsh-whale-ball` to the `dsh.profile.bundles` array in that directory’s `package.json` and restart DSH.

**Option 3: from source**

```powershell
git clone https://github.com/JacobYixi/dsh-whale-ball.git
cd dsh-whale-ball
# link the local directory into the profile
```

## What it feels like

- **One click opens, one click closes** (upstream needed a double click to hide)
- **Drag it to a screen edge and half of it goes off-screen**; the ball stays tucked until you click it
- **Hover for the balance card** next to the cursor, with a “focus remaining” line while a timer runs
- **Right-click the ball** for a self-drawn menu: open/close panel, focus, screenshot translate, screenshot ask, quit
- **The “⋯” menu** holds theme, colour mode, new conversation, history, about/changelog, check for updates, close window
- **Appearance settings live in the panel**: skins, colour mode, ball icon and size, chat background, assistant name
- **Focus**: a clock icon in the title bar opens the pomodoro — the same timer as the one in DSH; the ball shows a progress arc while it runs
- **Approval bubble**: when DSH needs authorisation the ball offers “Reject / Approve once” right there
- **Question bubble**: when the assistant asks via `ask_user_question`, the ball shows the questions, options and a multi-line box, answerable in place
- **Screenshot translate / ask**: right-click, drag a region, and the image lands as an attachment above the composer — you decide whether to send it
- **Main window ↔ ball**: “minimise to ball” in the main window and “expand to main window” in the panel keep the session in sync
- In history, clicking a conversation switches to it; `‹` goes back one level
- **Archived (deleted in DSH) sessions are hidden**

- **Workspace picker**: choose which workspace a new chat belongs to; an existing conversation never gets moved

## Shortcuts and gestures

On the ball (Windows desktop):

| Action | Effect |
| --- | --- |
| Left click | Open / close the panel |
| Hold left button and drag | Move the ball; dragging to a screen edge hides half of it |
| Hover | Show the balance card (including focus remaining) |
| Right click | Self-drawn menu: open/close panel, focus, screenshot translate, screenshot ask, quit |

In the panel:

| Action | Effect |
| --- | --- |
| Enter | Send the message |
| Shift + Enter | New line |
| Esc | Close one layer at a time: sub-page → dropdown → panel |
| ✎ in the title bar | Start a new conversation |
| Clock icon in the title bar | Focus (pomodoro) |
| ⋯ in the title bar | Theme, colour mode, new conversation, history, about, check for updates, close window |
| ‹ at the top-left of history | Back one level |
| ✕ on a question card | Skip that question (a real skip, not just hiding the card) |

Bubbles on the ball (approval / question):

| Action | Effect |
| --- | --- |
| Click an option | With a single question and single choice, clicking submits immediately |
| “Submit” | Submit the selected options and typed answer |
| “Answer in main window” / Esc | Skip and hand the question back to the DSH main window |
| Drag the card | Move the bubble |

The ball has no scroll-wheel or middle-click gestures and registers no global hotkeys — it does not steal system keys.

## Themes

Eight skins, each with a light and a dark palette; they follow the system light/dark setting, or you can pin one.

| | | | |
| --- | --- | --- | --- |
| Glass | Sand | Grit | Haze |
| Mint | Linen | Sakura | Midnight |

![Theme overview](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/skins.png)

- **The weave is real weave**: CSS-drawn warp and weft, not a bitmap, so it stays sharp at any DPI; Grit/Linen/Sand show obvious fabric, Glass/Mint/Sakura/Midnight stay clean
- **Grain**: each skin has its own noise strength; dark mode drops the weave and keeps only grain
- **Custom**: pick “+” to set your own background and accent colour, with three grain levels (grain and weave are one knob)
- **Colour mode**: follow system / light / dark; the Midnight skin stays dark in every mode

Panel and menu in a dark theme:

![Dark](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/panel-dark.png)

## What this fork changes

Everything below is appearance and interaction work on top of upstream 0.19.0; **DSH itself is untouched**:

**Ball**
- Whale-tail icon (vector, light and dark variants, follows the system theme)
- 48 DIP (upstream 60), selectable 44–84
- One click opens/closes; dragging to an edge hides half
- Position remembered as “ratio of the screen + monitor id”, so it survives monitor changes
- A watchdog brings it back if Win+D or another window hides it

**Appearance** (not in upstream)
- Eight skins plus custom colours, with real weave and grain
- Follow system / light / dark colour modes
- The whole appearance settings page moved into the ball panel (the old DSH settings tab is gone)
- Panel is 432×628 DIP by default, freely resizable down to 340×420, close to the usual desktop-assistant proportions
- The balance card pops up next to the cursor (upstream could be pushed off-screen at the edge) and shows focus remaining

**Focus / pomodoro**
- A pomodoro view inside the ball, sharing one timer with the DSH-side plugin (`dsh-ladybug-yoyo-pomodoro` owns the clock)
- A progress arc around the ball, with a flash when the timer ends
- If the plugin is not installed, the entry point is not rendered and nothing breaks

**Approval and questions** (not in upstream)
- Approval: when the host actually asks (policy set to “ask”), the card next to the ball shows the tool, reason, command and directory with “Reject / Approve once”; the main window keeps its approval card too and whichever is answered first wins. Concurrent approvals queue on the ball; after 120 seconds the request keeps waiting in the main window; answering in the main window dismisses the ball card.
- Questions: the question card is rendered by DSH’s native question view inside the ball panel. If the panel is open on the same session it shows directly; if the panel is closed on the same session the ball shows “click to open the panel”; for another session it shows “answer in the main window” and clicking only focuses the main window without switching the panel (switching would cancel the pending question). Answering or skipping in the main window closes the notification bubble.

**Screenshots**
- Right-click → screenshot translate / ask → drag a region
- The image becomes an attachment above the composer and is **never sent automatically**
- Translation goes into a dedicated “screenshot translate” session; asking stays in the current one

**Main window ↔ ball**
- “Minimise to ball” in the main window: the panel opens and the main window minimises
- “Expand to main window” in the panel: the panel closes, the main window returns with the session you left

**Sessions**
- History reads DSH’s own conversation list instead of only what this panel has seen
- You can keep scrolling back: the top of the list hints that earlier messages exist, and reaching the top keeps loading them until the very first message
- Archived sessions are hidden; clicking a deleted one warns and removes it from the list
- The “clear chat history” button is gone — it only cleared a local array while looking like it deleted sessions

**Permissions**
- An “auto review” entry in the permission menu, for use with `@deepseek-ai/dsh-experimental-auto-review`
- Fixed the pill showing “full access” while “auto review” was selected

**Maintenance**
- “Check for updates” inside the panel: manual, upgrades only, falls back to the GitHub API
- Changelog is a full page; About keeps one line, version and credit

**Details**
- Window is not always-on-top by default
- Frosted panel look; dark-mode variables lifted to the whole layer so popovers no longer render black text
- Chinese and English strings kept in sync
- Fixed a temp-file leak (a `.tmp` written every second plus leftover balance requests)

## Upgrade

- `⋯ → Check for updates` in the panel (GitHub Releases, never downgrades), or
- `npm install dsh-whale-ball@latest` in the profile directory, then restart DSH

## Uninstall

```powershell
cd "$env:USERPROFILE\.dsh\profiles\desktop"
npm uninstall dsh-whale-ball
```

Remove `dsh-whale-ball` from `dsh.profile.bundles` and restart DSH. The data directory `%LOCALAPPDATA%\dsh-whale-ball` (position, theme, preferences) is left in place; delete it if you want a clean slate.

## FAQ
- **Question cards shown before a host restart are effectively void.** On boot the leftover `question.json` is removed (judged by the `host-boot.json` timestamp, so restarting the ball does not trigger it) — the agent that asked no longer exists, so there is nowhere to deliver an answer and the card would only look clickable. Approvals are unaffected: they are resolved by `callId`.

**No ball after installing?** Check `engines.dsh` (`0.2.1-rc.2 ~ 0.3.0`) and the tail of `%LOCALAPPDATA%\dsh-whale-ball\ball.log`; usually a missing WebView2 runtime.

**Two balls?** You probably still have the upstream `dsh-desktop-ball` enabled. They can coexist, but one is enough.

**Esc needs two presses?** Menus close layer by layer: subpage → dropdown → panel. By design.

**No pomodoro entry?** It requires the separate `dsh-ladybug-yoyo-pomodoro` plugin; without it the entry is hidden.



- **Windows only**; other platforms will fail
- **The panel is not true frosted glass**: WinForms + WebView2 is an HWND-hosted surface, so it cannot blur what is behind it; the frost effect is simulated
- **It can coexist with upstream `dsh-desktop-ball`** (package name, plugin id, routes, data directory, mutex and global keys are all isolated), but enabling both at once is not recommended: you get two balls, and `Esc` is handled by both panels
- The ball process is started by DSH; if you kill it, only a DSH restart brings it back
- **The pomodoro is fixed at 25 minutes** (the clock lives in the pomodoro plugin; this project does not add 45/60-minute or long-break modes)
- A question batch with **more than 4 questions** does not pop a ball bubble; it shows only in the panel
- Session hand-off is one-shot: switching to another conversation inside the ball does not switch the main window

## Known limitations

- Question cards are rendered by DSH itself, and a single question is claimed by exactly one client. If the main window claims it first, the card inside the ball panel is **read-only** — follow its hint and answer in the main window.
- An already-answered question card may briefly linger in the panel. **Click it to dismiss**; the ball does not auto-clean it.

## Development

No build step: `index.js` is the host half, `client.js` is the UI half, and the native part is started at runtime by `native\ball.ps1` through PowerShell.

```powershell
node --check index.js
node --check client.js
```

## Licence

MIT. The upstream copyright notice reads "the dsh-desktop-ball contributors" (author [han8421](https://github.com/han8421)); this fork's changes are maintained by [@JacobYixi](https://github.com/JacobYixi), see `LICENSE`.

The whale-tail icon is an original vector drawn for this project; the official DSH whale logo is not part of it.
