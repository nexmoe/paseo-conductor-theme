# Conductor Theme

Conductor Theme brings Conductor’s workspace and conversation design to Paseo. It pairs a light palette with **Conductor Dark**, a warm charcoal palette for the workspace, composer, and chat. It also adds features to the conversation, including Pele-rendered Mermaid, interactive HTML, and a per-turn file recap.

![Conductor Theme workspace with chat, a Markdown table, and the file explorer](assets/chat.png)

## What changes

| Area | Behavior |
| --- | --- |
| Workspace | Restyles the sidebar, workspace header, tabs, explorer, Git diff, and workspace menus. The wide layout gives files and changes a separate rail alongside the main pane. |
| Composer | Restyles the input, model search, provider list, reasoning effort, and permission controls. The model picker puts effort and model management in the same menu where supported. |
| Timeline | Combines tools, reasoning, and progress into expandable groups. Summaries count reads, edits, and commands, and expanded rows can show shell output or inline diffs. |
| Completed turns | File chips show added and removed line counts and open a list with paths. The turn menu keeps fork-to-tab, fork-to-workspace, and provider-supported reset together. |
| Prompts and replies | Renders inline code and fenced blocks in user messages, folds long prompts, and lets you copy selections as text or Markdown. In the Command Center, copy the last turn as Markdown or jump to another prompt. |
| Mermaid | On desktop and web, the daemon uses [Pele](https://www.npmjs.com/package/pele) to turn Mermaid into SVG. Diagrams stay inline with zoom, source, and fullscreen controls. Redraw retries a failed render. |
| HTML | New agent sessions receive `html_render` for inline charts, tables, and small interactive pages. Open the result fullscreen or in a browser. A compatible local Chrome Headless Shell also enables layout preview. |
| Images | Groups image previews and opens them in a full-size viewer. Browse multiple images in the same reply. |
| Narrow web and native | The narrow web layout has a prompt outline. iOS and Android support the palette, grouped steps, and expandable per-file recaps. |

## Screenshots

| Workspace and chat | Conversation tools |
| --- | --- |
| [Workspace and Git diff](assets/workspace.png) | [Expanded tool steps](assets/tool-steps.png) |
| [Model picker and effort](assets/model-picker.png) | [Formatted prompts and copy as Markdown](assets/copy-markdown.png) |
| [Mobile web chat outline](assets/mobile-web.png) | [Fork and reset actions](assets/turn-actions.png) |

### File changes in a completed turn

![File chips and the expanded list with repo-relative paths and line counts](assets/file-recap.png)

### Conductor Dark

![Conductor Dark with a Pele-rendered Mermaid diagram](assets/dark-mermaid.png)

[Dark model picker and inline HTML](assets/dark-model-picker.png)

### Mermaid rendered with Pele

![A Mermaid flowchart rendered by Pele in a Paseo conversation](assets/mermaid-pele.png)

### HTML inside a conversation

![A chart rendered in the conversation by html_render](assets/inline-html.png)

## Install

```sh
paseo plugin add nexmoe/conductor-theme
```

Use Paseo 0.16 through 0.18 and enable plugins on your host. In **Settings → Appearance**, select **Conductor Auto** to follow your system. Choose **Conductor Theme** for fixed light or **Conductor Dark** for fixed dark. The daemon needs npm to install locked runtime dependencies.

For platform support and data access, see the [English overview](OVERVIEW.md) or [中文介绍](OVERVIEW.zh-CN.md). The chat layout builds on [Chat Polish](https://github.com/lthieu96/paseo-chat-polish/tree/308b3e4f401222b797cec6a37ff4bbc2f81e9e) by Hieu Le. Its MIT notice is in [LICENSE.chat-polish](LICENSE.chat-polish).

## Develop

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
```
