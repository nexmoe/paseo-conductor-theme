// What the plugin does to Paseo's own app on desktop and web, through its DOM and settings; each part lives in client/web/.
export { clampUserMessages } from "./web/user-messages";
export { renderUserMarkdown } from "./web/user-markdown";
export { setCompactHandler } from "./web/context-card";
export { centerControlText } from "./web/control-font";
export { openAgentIds, subagentPaneShown, watchDom } from "./web/dom";
export { loadPaseoLightbox, type PaseoLightbox } from "./web/lightbox";
export { setRailProviders, type RailProvider } from "./web/model-picker";
export { stylePluginViews } from "./web/plugin-views";
export { bindPromptKeys, followExpansionAtBottom, jumpToPrompt } from "./web/prompts";
export { followThemeColors, restyleNative } from "./web/restyle";
export { setLanguage } from "./web/rich-text";
export { selectionCopyMenu } from "./web/selection-copy";
export { readHostAppearance, type HostAppearance } from "./web/host";
export { seriesFrom } from "./web/mermaid";
