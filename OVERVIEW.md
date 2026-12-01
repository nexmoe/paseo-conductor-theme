Conductor Theme brings Conductor’s workspace and chat design to Paseo. It applies a warm light palette and restyles the sidebar, workspace header, tabs, file explorer, and composer on desktop and in wide browsers.

The conversation layout groups tool steps, folds long replies, and shows the files changed during a turn. It also renders Markdown code, charts, diagrams, and image previews. On narrow browsers, a chat outline lets you jump between loaded messages. The native iOS and Android apps support the palette, grouped steps, and expandable file recaps.

Select Conductor Theme in Settings → Appearance on each device. It supports Paseo 0.16 through 0.18. The daemon needs npm to prepare the plugin. The plugin requires no separate account or token.

File recaps read the current agent turn and use local Git commands to inspect workspace changes. Image previews read image files from the daemon and send them to the connected Paseo client. New agent sessions get a local HTML rendering tool for desktop and web. Its input can be retained in the agent provider’s transcript. Rendered pages are cached on the daemon and can load external assets referenced in the HTML. The plugin can check page layout with a supported Chrome headless shell already on the daemon.
