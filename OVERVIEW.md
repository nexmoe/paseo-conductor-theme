Conductor Theme brings Conductor’s workspace and chat design to Paseo. The light palette uses a white conversation area and a soft gray sidebar. Conductor Dark uses warm charcoal surfaces and copper accents. Across desktop, web, and native iOS and Android apps, the theme also restyles the workspace header, tabs, sidebar, explorer, and composer.

## Conversation

- Tool calls, reasoning, and progress updates can appear in one expandable group. The summary counts edits, reads, commands, and other actions. Open it to inspect details such as shell output and inline file diffs.
- Completed turns show changed files with added and removed line counts, folding extra files into a `+N more` chip. Select a file to open it in Paseo (on older versions, it shows the path). On desktop and web, the turn menu also brings together forking into a new tab or workspace and resetting the conversation where the provider supports it.
- Desktop and web render inline code and fenced code in your prompts, collapse long prompts, and offer plain text or Markdown when you select text in a reply. The Command Center can copy the last turn as Markdown and jump to the previous or next prompt.

## Diagrams, pages, and images

- Mermaid fences render as SVG through Pele on the Paseo daemon. Desktop and web keep the diagram in the conversation, with zoom and fullscreen. A redraw control can retry a failed diagram. Pele diagrams follow the active light or dark theme. The source stays available when Pele cannot render it.
- New agent sessions get a local `html_render` tool. Agents can publish a chart, interactive table, or small HTML page inside a desktop or web conversation. The page can also open in fullscreen or in a browser. If the daemon already has a supported Chrome Headless Shell, agents can preview the layout at chat widths before publishing.
- Image attachments and image links in replies can appear as thumbnails with a full-size viewer. The viewer supports browsing multiple images in a reply.

## Setup and data

Use Paseo 0.16 or later. Enable plugins on the host, then select **Conductor Auto** in **Settings → Appearance** on each device to follow the operating system. **Conductor Theme** and **Conductor Dark** are fixed light and dark options. The daemon needs npm to prepare the locked dependencies. The plugin needs no separate account or token.

In a narrow browser, the chat outline jumps to loaded prompts. Native iOS and Android apps support the palette, workspace chrome restyling (header, tabs, sidebar, composer), grouped steps, and expandable file recaps. The Pele and inline HTML views require desktop or web.

File recaps inspect the current turn and local Git changes. The daemon renders Mermaid source and returns SVG to the Paseo client. It reads local images when the client requests a preview. The HTML tool caches pages on the daemon. Inputs can remain in the agent provider’s transcript. Rendered pages can load external assets referenced in the HTML.
