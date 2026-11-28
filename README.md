# Five

A calm, private, single-file app for the five daily prayers — live times, a gentle timeline, and nothing stored anywhere but your browser.

## Table of Contents
- [Motivation](#bulb-motivation)
- [Screenshots](#computer-screenshots)
- [Installation & Usage](#rocket-installation--usage)
  - [Installation](#installation)
  - [Usage](#usage)
- [Contributing](#handshake-contributing)
- [History](#scroll-history)
- [Credits](#clap-credits)
- [License](#receipt-license)

## :bulb: Motivation
Most prayer apps ask for an account, send your location to a server, or bury the time you actually need behind menus. Five is a deliberately small MVP: open one file and immediately see the five prayer times with a live countdown to the prayer that matters now.

Prayer times are calculated locally from your coordinates — no time API, no backend, no telemetry. Your log, settings and preferences stay in this browser's local storage.

## :computer: Screenshots
![Five home screen](screenshot.jpeg)

## :rocket: Installation & Usage

### Installation
1. Clone the repository: `git clone https://github.com/gitzain/five.git && cd five`
2. Open `five.html` in a modern browser. There is no build step and no package to install.
3. For notifications and offline support, serve the folder locally with `python3 -m http.server 8000` and visit `http://localhost:8000/five.html`. Browsers only grant notification permission and register service workers on `https://` or `localhost`.

### Usage
- The home screen shows five chronological prayer bands. The relevant prayer expands automatically with a countdown, and a gentle animation keeps the dawn scene calm but alive.
- Drag your thumb (or mouse) up and down over the timeline to peek at any prayer. Release and it springs back to the current prayer, or the next one you have not prayed yet.
- Tap the check circle to mark a prayer complete. Tap it again to unmark it.
- In Settings, choose a preset city or use GPS, pick a calculation convention and Asr school, and optionally enable prayer notifications with quiet hours.
- Everything is stored locally in the browser — no account and no network service are involved.

## :handshake: Contributing
1. Fork it!
2. Create your feature branch: `git checkout -b my-new-feature`
3. Commit your changes using Conventional Commits: `git commit -m "feat(scope): Add feature description"`
4. Push to the branch: `git push origin my-new-feature`
5. Submit a pull request :D

## :scroll: History
28/11/26: v1 MVP published to GitHub.  

## :clap: Credits
- Zain Khan — author and maintainer
- Template for this README is <a href="https://github.com/gitzain/template-README">template-readme</a> created by <a href="https://iamzain.com">Zain Khan</a>

## :receipt: License
Released into the public domain under the Unlicense. See the LICENSE file in this project's directory.
