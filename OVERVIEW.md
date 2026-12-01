Mineral Light gives Paseo a white content area, a gray sidebar, and warm brown accents. It adjusts navigation, tabs, and the composer on desktop and in wide browsers. On narrow browsers, the chat outline jumps to loaded messages.

The chat layout groups tool steps, folds long messages, renders Markdown code and diagrams, and shows image previews and file changes for each turn. The native iOS and Android apps support the palette, grouped steps, and expandable file recaps. Inline HTML is available on desktop and web.

Use Paseo 0.16, 0.17, or 0.18 and select Mineral Light in Settings → Appearance on each device. The daemon needs npm to prepare the plugin. The plugin requires no separate account or token.

File recaps read the current agent turn and use local Git commands to inspect workspace changes. Image previews read image files from the daemon and send them to the connected Paseo client. The plugin gives new agent sessions a local HTML rendering tool. Its input can be retained in the agent provider's transcript. Rendered pages are cached on the daemon and can load external assets referenced in the HTML. If a supported local Chrome headless shell is already present, the tool can also check page layout.
