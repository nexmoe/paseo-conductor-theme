# Conductor Theme

Conductor Theme brings Conductor’s workspace and chat design to Paseo. It gives your agent sessions a warm light palette and a compact workspace. It is a community plugin for Paseo.

![Conductor Theme chat with a Markdown table and the file explorer](assets/chat.png)

- **Workspace.** Restyles the sidebar, header, tabs, file explorer, and composer on desktop and in wide browsers.
- **Chat.** Groups tool steps, folds long replies, and lists files changed during a turn. Supports Markdown code, charts, diagrams, and image previews.
- **Mobile.** The narrow web layout includes a chat outline. Native iOS and Android support the palette, grouped steps, and expandable file recaps.

## Screenshots

- [Workspace and Git diff](assets/workspace.png)
- [Expanded tool steps](assets/tool-steps.png)
- [Chat outline on a narrow browser](assets/mobile-web.png)

## Install

```sh
paseo plugin add git:nexmoe/paseo-conductor-theme
```

Use Paseo 0.16 through 0.18 and enable plugins on your host. Select **Conductor Theme** in **Settings → Appearance** on each device. The daemon needs npm to install the locked runtime dependencies.

See the [plugin overview](OVERVIEW.md) for data access and [中文介绍](OVERVIEW.zh-CN.md) for the Chinese overview. The chat layout builds on [Chat Polish](https://github.com/lthieu96/paseo-chat-polish/tree/308b3e4f401222b797cec6a37ff4bbc2c2f81e9e) by Hieu Le. Its MIT notice is in [LICENSE.chat-polish](LICENSE.chat-polish).

## Develop

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
```
