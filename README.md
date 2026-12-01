# Mineral Light

A warm light theme, a compact workspace, and a chat layout for Paseo 0.16–0.18.

![Mineral Light in a Paseo workspace](assets/workspace.png)

## Install

```sh
paseo plugin add git:nexmoe/paseo-mineral-light
```

Enable plugins for your host, then select **Mineral Light** in **Settings → Appearance** on each device. Use the daemon's installed npm to prepare the locked runtime dependencies.

See [the plugin overview](OVERVIEW.md) for platform support and data access. The chat layout builds on [Chat Polish](https://github.com/lthieu96/paseo-chat-polish/tree/308b3e4f401222b797cec6a37ff4bbc2c2f81e9e) by Hieu Le. Its MIT notice is in [LICENSE.chat-polish](LICENSE.chat-polish).

## Develop

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
```
