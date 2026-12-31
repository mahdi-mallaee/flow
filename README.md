<div align="center">
  <img src="assets/icon.png" alt="Flow logo" width="64" height="64" />
  <h1>Flow — Tab Manager</h1>
  <p>A fast, local-first tab and window session manager for <strong>Chrome</strong> and <strong>Firefox</strong> (Manifest V3).</p>
  <p>
    <a href="https://chromewebstore.google.com/detail/flow-tab-manager/ddmmamibgihlgejeklfopeebcnobmfeb">Chrome Web Store</a>
    &nbsp;·&nbsp;
    <a href="https://github.com/mahdi-mallaee/flow/releases">Releases</a>
    &nbsp;·&nbsp;
    <a href="LICENSE.md">GPL-3.0 License</a>
  </p>
</div>

---

## Screenshots

| Full-Screen Workspace & Tab Groups | Compact Popup & Session Actions |
| :---: | :---: |
| ![Flow Workspace](page/assets/screenshots/1.png) | ![Flow Popup](page/assets/screenshots/2.png) |

| Four Handcrafted Themes | Dark Workspace, Batch Actions & Search |
| :---: | :---: |
| ![Flow Themes](page/assets/screenshots/3.png) | ![Flow Search & Batch Actions](page/assets/screenshots/4.png) |

<p align="center">
  <img src="page/assets/screenshots/5.png" alt="Flow Local Backups and Settings" width="70%" />
</p>

---

## Features

- **Full-Screen Workspace**: Manage every saved session side by side with color-coded tab groups, pinned tab badges, drag-and-drop organization, List/Grid view toggles, batch tab actions (open, copy URLs, group, move, delete), and cross-session search.
- **Compact Popup & Side Panel**: Access sessions from the toolbar popup or Chrome Side Panel with an always-visible quick search (with match highlighting), one-click saving of unsaved windows, drag-to-reorder handles, and a labeled session menu (`Focus Window`, `Close Window`, `Open in Workspace`, `Rename`, `Pin as Main`, `Freeze Auto-Save`, color picker, and `Delete`).
- **Smart Automation & Modes**:
  - **Auto-Save**: Keeps open session windows synced in the background so closing a window or restarting the browser won't lose your tabs.
  - **Main Session**: Pin a session to auto-open on browser startup.
  - **Freeze Auto-Save**: Lock a session's saved tabs while you browse freely in its window.
  - **Zen Mode**: Optionally open sessions inside the current window instead of spawning a new one.
  - **Window Position Restore & Session Badge**: Optional display-position saving and toolbar badge indicator.
- **Interactive Onboarding Wizard**: Guides new users through Flow's live-window model, theme and toolbar setup, switching modes, power controls, and saving their first session — replayable anytime via **Settings → Getting Started Guide**.
- **Local Backups & Portability**: Scheduled auto-backups via MV3 alarms, automatic backup snapshots before deleting a session, manual snapshots, and JSON export/import.
- **4 Handcrafted Themes**: Light, Dark, Deep Blue, and Purple — or follow your system preference automatically.
- **Privacy-First & Open Source**: All data stays in local browser storage with zero tracking or telemetry. Licensed under GPL-3.0.

---

## Getting Started

Flow uses **pnpm** and the [Plasmo](https://docs.plasmo.com/) framework.

```bash
git clone https://github.com/mahdi-mallaee/flow.git
cd flow
pnpm install
```

### Scripts

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Start Plasmo dev server with hot reloading |
| `pnpm build` | Production build for Chrome MV3 (`./build/chrome-mv3-prod`) |
| `pnpm firefox` | Production build for Firefox MV3 (`./build/firefox-mv3-prod`) |
| `pnpm package` | Package Chrome MV3 `.zip` artifact |
| `pnpm package:firefox` | Package Firefox MV3 `.zip` artifact |
| `pnpm test:e2e` | Run Playwright E2E tests |

### Load the Extension Locally

- **Chrome / Chromium**: Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select `./build/chrome-mv3-dev` or `./build/chrome-mv3-prod`.
- **Firefox**: Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and select `./build/firefox-mv3-prod/manifest.json`.

---

## Architecture

Flow is built with **Plasmo**, **React 19**, **TypeScript**, **Motion**, **react-router-dom**, and **@plasmohq/storage** across three clean layers:

- **UI Layer** (`popup.tsx`, `tabs/`, `views/`, `components/`): Renders reactive views using custom hooks and dispatches intent exclusively through actions.
- **Actions Layer** (`actions/`): Coordinates browser extension APIs (`chrome.tabs`, `chrome.windows`, `chrome.tabGroups`, `chrome.alarms`) and persistence via `store`.
- **Store Layer** (`store/`): Wraps `@plasmohq/storage` (`local` area) with validation and defaults.

To prevent race conditions between the background service worker and UI views, sessions are partitioned across three storage keys:

1. `basicSessions` — Static metadata (`id`, `title`, `colorCode`, `main`, `groups`, `windowPos`)
2. `openSessions` — Runtime state (`isOpen`, `sessionId`, `windowId`, `freeze`)
3. `sessionsTabs` — Saved tab lists per session

Each session mutation updates `sessionsStatusId` so active UI views stay synchronized automatically.

---

## Chrome Web Store Description

Web Store link: https://chromewebstore.google.com/detail/flow-tab-manager/ddmmamibgihlgejeklfopeebcnobmfeb

Flow is a fast, clean, open-source tab and window manager built to keep your browser organized without getting in your way. Turn cluttered windows into saved sessions, group related tabs in a full-screen Workspace, and jump back into any workflow in one click.

**Key Features**
• **Full-Screen Workspace & Tab Groups**: Organize tabs across sessions with color-coded Chrome Tab Groups, drag-and-drop sorting, Grid and List views, pinned tab badges, and bulk actions (open, copy URLs, group, move, or delete multiple tabs at once).
• **Redesigned Compact Popup & Side Panel**: Switch sessions fast with always-visible quick search and match highlights, drag-to-reorder handles, and a clear labeled action menu for every session.
• **Automatic Background Saving**: Close any session window without hesitation—Flow saves your tabs automatically as you browse and keeps them synced.
• **Unsaved Windows**: Spot open windows that aren't saved yet and turn them into sessions with a single click.
• **Main Session & Freeze Mode**: Pin a Main Session to launch on browser startup, or freeze a session to lock its saved tabs while you explore freely.
• **Zen Mode & Flexible Toolbar Actions**: Open Flow as a popup, side panel, or full-screen Workspace, and optionally open sessions inside your current window.
• **Interactive Onboarding Wizard**: A 5-step setup with a live-window demo, theme and toolbar mode picker, power-control walkthrough, and one-click first session creation—replayable anytime from Settings → Getting Started Guide.
• **Local Backups & JSON Export**: Protect your work with scheduled automatic snapshots, automatic backups before deleting sessions, and easy JSON import/export.
• **Four Handcrafted Themes**: Choose from Light, Dark, Deep Blue, Purple, or match your system theme automatically.
• **100% Local & Open Source**: Your tabs stay on your device—no accounts, no cloud sync required, no tracking.

**What's new in 1.3.0**
• Added an interactive 5-step Onboarding Wizard for new installs (live-window demo, theme & mode setup, power controls walkthrough, and first-session creation), replayable anytime via Settings → Getting Started Guide
• Redesigned full-screen Workspace with color-coded Tab Groups, drag-and-drop organization, Grid/List views, batch actions, and cross-session search
• Refreshed compact popup UI with always-visible quick search and highlights, one-click unsaved window saving, labeled session action menu (including Close Window and helpful hints), and drag-to-reorder
• Modernized 4-theme design system (Light, Dark, Deep Blue, Purple + System) with crisp contrast across popup, Workspace, Settings, and Backups
• Faster popup startup and improved Chrome & Firefox MV3 reliability (fixed Firefox manifest overrides, `onInstalled`, tab update ordering, stale window IDs, and partition-safe reordering)
• Added Playwright E2E test suite and GitHub Actions CI/CD release pipeline

**Previous Releases**
• **1.2.8** — Added session badge; removed the unsaved window popup
• **1.2.7** — Added session details to view and move tabs between sessions; Chrome context menu to move tabs; optional permissions review view
• **1.2.6** — Added window position saving and bug fixes
• **1.2.5** — Discarding tabs after titles load for better search and visibility; clicking open sessions brings them to front
• **1.2.4** — Bug fixes
• **1.2.3** — Added session search, reordering, and color changes
• **1.2.2** — Added session freeze and code improvements
• **1.2.1** — Reorganized settings and added additional settings
• **1.2.0** — Added Deep Blue and Purple themes, performance improvements, and bug fixes
• **1.1.0** — Open sessions in current window, pinned tabs support, unsaved window alerts, and open-source release

#tab-manager #session-manager #tab-groups #productivity #flow

---

## Contributing & License

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.  
Flow is licensed under the GNU General Public License v3.0 — see [LICENSE.md](LICENSE.md) for details.

### Built With

- [Plasmo](https://docs.plasmo.com/)
- [React](https://react.dev/)
- [Motion](https://motion.dev/)
