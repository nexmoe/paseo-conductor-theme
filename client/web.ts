import type { PluginClientContext } from "@getpaseo/plugin/client";
import { Platform } from "react-native";
import { menuStyles } from "./menu-styles";
import { detailColors, mineralPalette as palette } from "./palette";
import { installModelPickerActions, modelPickerStyles } from "./model-picker";
import { installMobileOutline, mobileOutlineBaseStyles, mobileWorkspaceStyles } from "./mobile-web";
import { statusStyles } from "./status-styles";
import { installTurnFooter, turnFooter, turnFooterBaseStyles, turnFooterStyles } from "./turn-footer-web";
import { workspaceCardBaseStyles, workspaceCardSelector, workspaceCardStyles, workspaceCardTitleSelector } from "./workspace-card-styles";

const title = '[data-testid="workspace-header-title"]';
const subtitle = '[data-testid="workspace-header-subtitle"]';
const header = '[data-testid="composer-dock-header"]';
const headerRow = `${header} > div > div:has(${title})`;
const projectGroup = `div:has(> ${subtitle})`;
const titleGroup = `${header} div:has(> ${title}):has(> div > ${subtitle})`;
const tabs = '[data-testid="workspace-tabs-row"]';
const tabSelector = '[data-testid^="workspace-tab-"][aria-selected]';
const tab = `${tabs} ${tabSelector}`;
const sidebarActions = '[data-testid="sidebar-nav-scroll"] :is([data-testid="sidebar-global-new-workspace"], [data-testid="sidebar-sessions"], [data-testid="sidebar-search"], [data-testid="sidebar-schedules"])';
const explorer = '[data-testid="workspace-explorer-sidebar"]';
const explorerToggle = '[data-testid="workspace-explorer-toggle"][aria-expanded]';
const explorerDock = `[id^="file-explorer-gesture-host-"]:has(${explorer})`;
const openExplorerDock = `${explorerDock}:has([data-testid="workspace-explorer-sidebar-resize-handle"])`;
// macOS renders the toggle in a separate titlebar slot, outside both toolbars.
const explorerTitlebarSlot = `div:has(> ${explorerToggle}):not(${header} *, ${explorer} *)`;
const explorerTabs = `${explorer} ${tabs}`;
const explorerTabRail = `${explorer} > div:has(> div > ${tabs})`;
const explorerToolbar = `${explorer} :is([data-testid="changes-repository-header"], [data-testid="files-pane-header"])`;
const explorerTree = `${explorer} :is([data-testid="file-explorer-tree-scroll"], [data-testid="changes-file-tree"])`;
const diffCanvas = '[data-testid="git-diff-canvas-root"]';
const explorerDiffSurface = `${explorer} div:has(> ${diffCanvas})`;
const workspaceTabs = `${tabs}:not(${explorer} *)`;
const workspaceTab = `${workspaceTabs} ${tabSelector}`;
const tabCloseScrim = `${workspaceTabs} linearGradient[id^="trailing-action-scrim-"] stop`;
const chatScroll = '[data-testid="agent-chat-scroll"]';
const chatLane = '[data-chat-rail-lane="true"]';
const chatOutline = '[data-testid="chat-outline-rail"]';
const chatOutlineTick = `${chatOutline} [data-testid^="chat-outline-tick-"]`;
const chatOutlinePreview = `${chatOutline} [data-testid="chat-outline-preview"]`;
const chatRow = '[data-history-row-id]';
const assistantProse = `${chatScroll} [data-testid="assistant-message"] .enrm-text`;
const userMessage = '[data-testid="user-message"]';
const messageBubble = `${userMessage} > div:first-child > div:not([role="button"], [data-testid="user-message-trailing-row"])`;
const messageText = `${userMessage} [data-message-text="true"]`;
const composerRoot = '[data-testid="message-input-root"]';
const composer = `${composerRoot}:not(:has([data-testid="composer-fullscreen"]))`;
const composerColumn = `${chatLane} > div:has(:is(${composerRoot}, [data-testid="composer-track-scroll"]))`;
const contextMeter = '[data-testid="message-input-root"] [data-testid="context-window-meter"]';
const composerInput = 'textarea[data-composer-input]';
const composerEditor = `:is(${composerInput}, [data-testid="composer-readonly-content"])`;
// The regular composer places the input card inside its presentation and body views.
const composerCard = `${composer} > div > div > div:has(${composerEditor})`;
const composerActions = `${composer} :is(button, [role="button"]):is(
  [aria-label="Send message"], [aria-label="Queue message"],
  [aria-label="Send and steer"], [aria-label="Send and interrupt"],
  [aria-label="发送消息"], [aria-label="消息排队"],
  [aria-label="发送并引导"], [aria-label="发送并中断"],
  [aria-label="Stop agent"], [aria-label="停止 Agent"]
)`;
const headerPrimary = ':is([data-testid="changes-primary-cta"], [data-testid="workspace-open-in-editor-primary"])';
const headerCaret = ':is([data-testid="changes-primary-cta-caret"], [data-testid="workspace-open-in-editor-caret"])';
const headerSplit = `${headerRow} div:has(> ${headerPrimary})`;
const headerActions = `${headerSplit} > :is(${headerPrimary}, ${headerCaret})`;
const toolbarHeight = 40;
const headerControlHeight = 23;
const headerControlGutter = (toolbarHeight - 1 - headerControlHeight) / 2;
const headerControlBorder = "#e7e7e7";
const workspaceToolbarInset = 4;

export function installWorkspaceStyles(client: PluginClientContext): () => void {
  if (Platform.OS !== "web" || typeof document === "undefined") return () => {};
  const isDesktop = document.location.protocol === "paseo:";

  const style = document.createElement("style");
  style.id = "paseo-mineral-light-workspace";
  // The host updates this inherited Unistyles token when the user changes themes.
  const workspaceStyles = `
    ${isDesktop ? "" : mobileOutlineBaseStyles}
    ${workspaceCardBaseStyles}
    ${turnFooterBaseStyles}
    @container style(--colors-surface-sidebar: ${palette.sidebar}) {
      ${menuStyles}
      ${workspaceCardStyles}
      ${turnFooterStyles}

      [data-testid="composer-diff-stat-pill"] {
        display: none !important;
      }

      @supports (flex-basis: calc-size(auto, size)) and (transition-behavior: allow-discrete) {
        @media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
          ${explorerDock} {
            --mineral-explorer-duration: 200ms;
            --mineral-explorer-easing: cubic-bezier(0.4, 0, 0.4, 1);
            flex-basis: 0px;
            min-inline-size: 0;
            transition:
              flex-basis var(--mineral-explorer-duration) var(--mineral-explorer-easing),
              display var(--mineral-explorer-duration) allow-discrete;
          }

          /* Paseo retains the dock when hidden. Its own width remains the open flex basis. */
          ${openExplorerDock} {
            --mineral-explorer-duration: 240ms;
            --mineral-explorer-easing: cubic-bezier(0.22, 1, 0.36, 1);
            flex-basis: calc-size(auto, size);
          }

          @starting-style {
            ${openExplorerDock} { flex-basis: 0px; }
          }
        }
      }

      ${isDesktop ? `
      ${statusStyles}
      ${modelPickerStyles}

      ${headerRow} {
        min-block-size: ${toolbarHeight}px;
        background-color: ${palette.sidebar} !important;
        border-bottom-color: ${palette.border} !important;
      }

      @media (min-width: 768px) {
        ${explorerTitlebarSlot} {
          block-size: ${toolbarHeight}px !important;
        }
      }

      ${sidebarActions} {
        min-height: 34px;
        border-radius: 7px !important;
      }

      [data-testid="sidebar-nav-separator"] {
        background-color: ${palette.border} !important;
      }

      ${titleGroup} {
        flex-direction: row !important;
        align-items: center !important;
        gap: 12px !important;
      }

      ${titleGroup} > ${projectGroup} {
        max-inline-size: 32%;
        padding-inline-start: 10px;
        border-inline-start: 1px solid ${palette.border};
      }

      ${titleGroup} ${subtitle} {
        font-size: 12px !important;
        line-height: 16px;
        color: ${detailColors.secondaryText} !important;
      }

      ${header} ${title} {
        font-weight: 500 !important;
        font-size: 14px !important;
        line-height: 18px;
        max-inline-size: 100%;
      }

      ${headerRow} > div:has(${title}) {
        margin-inline-start: ${workspaceToolbarInset}px;
      }

      ${headerRow} > div:last-child:not(:has(${title})) {
        margin-inline-end: ${workspaceToolbarInset}px;
      }

      ${headerRow}:has(${headerPrimary}) {
        padding-inline-end: ${headerControlGutter}px !important;
      }

      ${headerRow} > div:last-child:has(${headerPrimary}),
      ${headerRow} div:has(> div > ${headerPrimary}) {
        gap: ${headerControlGutter}px !important;
      }

      ${headerSplit} {
        block-size: ${headerControlHeight}px !important;
        background-color: ${palette.background} !important;
        border: 1px solid ${headerControlBorder} !important;
        border-radius: 5px !important;
        box-shadow: 0 1px 2px rgb(44 40 38 / 9%) !important;
      }

      ${headerActions} {
        background-color: transparent !important;
        border: 0 !important;
        padding-block: 0 !important;
      }

      ${headerSplit} > ${headerCaret} {
        inline-size: ${headerControlHeight - 1}px !important;
        border-inline-start: 1px solid ${headerControlBorder} !important;
      }

      ${headerSplit} > ${headerCaret} svg {
        width: 13px;
        height: 13px;
      }

      ${headerActions}:not(:disabled, [aria-disabled="true"]):is(:hover, [aria-expanded="true"]) {
        background-color: ${palette.sidebarSelected} !important;
      }

      ${tabs} {
        border-bottom-color: ${palette.border} !important;
        min-block-size: ${toolbarHeight}px;
      }

      ${workspaceTabs},
      div:has(> ${workspaceTabs}) {
        background-color: ${palette.background} !important;
      }

      ${workspaceTabs} {
        padding-inline: ${workspaceToolbarInset}px;
      }

      ${tab} {
        border-radius: 7px !important;
      }

      ${tab}[aria-selected="true"] {
        background-color: ${palette.surface4} !important;
        box-shadow: inset 0 0 0 1px ${palette.border};
      }

      ${tab}[aria-selected="false"] [dir] {
        color: ${detailColors.secondaryText} !important;
      }

      ${workspaceTab} {
        position: relative;
        min-block-size: ${toolbarHeight - 1}px;
        background-color: transparent !important;
        border-radius: 4px !important;
      }

      ${workspaceTab}[aria-selected="true"] {
        background-color: transparent !important;
        box-shadow: none;
      }

      ${workspaceTab}[aria-selected="true"]::after {
        content: "";
        position: absolute;
        inset-block-end: 0;
        inset-inline: 4px;
        block-size: 2px;
        border-radius: 1px;
        background-color: ${detailColors.clay};
        pointer-events: none;
      }

      ${tabCloseScrim} {
        stop-color: ${palette.background} !important;
      }

      ${tab}[aria-selected="false"]:hover {
        background-color: ${palette.sidebarHover} !important;
      }

      ${workspaceTab}[aria-selected="false"]:hover {
        background-color: ${palette.surface3} !important;
      }

      ${tab}:focus-visible,
      ${headerActions}:focus-visible {
        outline: 2px solid ${palette.ring} !important;
        outline-offset: -2px;
      }

      ${explorer},
      ${explorerTabRail},
      ${explorerTabs},
      ${explorerToolbar},
      ${explorerTree},
      ${explorer} [data-testid="changes-header"],
      ${explorerDiffSurface} {
        background-color: ${palette.sidebar} !important;
      }

      ${explorerToolbar} {
        min-block-size: ${toolbarHeight}px;
        border-bottom-color: ${palette.border} !important;
      }

      /* The diff renderer paints its own opaque white pixels. Tint the composited
         canvas and its pinned header together against the sidebar background. */
      ${explorerDiffSurface} {
        isolation: isolate;
      }

      ${explorerDiffSurface} > ${diffCanvas} {
        mix-blend-mode: multiply;
      }

      ${explorer} [data-testid="files-pane-header"] {
        padding-inline: 12px !important;
      }

      ${chatOutline} {
        inset: 24px 8px 14px auto !important;
        justify-content: flex-start !important;
      }

      ${chatOutlineTick} {
        align-items: flex-end !important;
        padding-left: 0 !important;
        padding-right: 4px !important;
      }

      /* Keep the selected and hovered ticks the same width as the rest. */
      ${chatOutlineTick} > div:first-child {
        width: 20px !important;
        background-color: #dddbda !important;
      }

      ${chatOutlineTick}:is([aria-selected="true"], :hover, :focus-visible) > div:first-child {
        background-color: ${palette.foreground} !important;
      }

      ${chatOutlinePreview} {
        left: auto !important;
        right: calc(100% + 4px) !important;
      }

      /* Use the available pane width after sidebars and split panes are laid out. */
      ${chatLane},
      [data-chat-rail-active="true"] div${chatLane},
      ${chatScroll} > div {
        padding-inline: clamp(12px, 2%, 20px) !important;
      }

      ${composerColumn} {
        max-width: 896px !important;
      }

      /* Tighten the reading inset in narrow panes and keep the rail clear in wide ones. */
      ${chatScroll} :is(${chatRow} > div, ${turnFooter}:not(${chatRow} *)) {
        max-width: 914px !important;
        padding-inline: clamp(12px, calc(10% - 64px), 24px) !important;
      }
      ` : ""}

      ${chatScroll} {
        --mineral-prose-font: "Helvetica Neue", "PingFang SC", system-ui, sans-serif;
        --mineral-code-font: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
      }

      ${assistantProse},
      ${assistantProse} :is(p, ul, ol, h1, h2, h3, h4, h5, h6),
      ${chatScroll} ${messageText} {
        font-family: var(--mineral-prose-font) !important;
        font-size: 14px !important;
        line-height: 24px !important;
      }

      ${chatScroll} ${messageText} {
        line-height: 20px !important;
      }

      ${assistantProse},
      ${assistantProse} :is(p, ul, ol, h1, h2, h3, h4, h5, h6) {
        color: ${palette.foreground} !important;
      }

      ${assistantProse} :is(p, ul, ol) {
        font-weight: 400 !important;
      }

      ${assistantProse} > :is(p, ul, ol, blockquote):not(:last-child) {
        margin-block-end: 16px !important;
      }

      ${assistantProse} > :is(ul, ol) > li + li {
        margin-block-start: 4px !important;
      }

      ${assistantProse} ul > li::marker {
        color: #8e8885;
      }

      ${assistantProse} ol > li::marker {
        color: ${detailColors.secondaryText};
      }

      ${assistantProse} :is(h1, h2, h3, h4, h5, h6) {
        line-height: 1.35 !important;
        font-weight: 600 !important;
      }

      ${assistantProse} h1 {
        font-size: 19px !important;
      }

      ${assistantProse} h2 {
        font-size: 16px !important;
      }

      ${assistantProse} strong {
        font-weight: 600 !important;
      }

      ${assistantProse} a[href] {
        color: #906e69 !important;
        font-family: inherit !important;
        text-decoration: underline solid color-mix(in srgb, currentColor 40%, transparent) !important;
        text-decoration-thickness: 1px !important;
        text-underline-offset: 0.18em;
      }

      ${assistantProse} a[href]:is(:hover, :focus-visible) {
        text-decoration-color: currentColor !important;
      }

      ${assistantProse} blockquote {
        border-inline-start: 2px solid ${detailColors.clay} !important;
        background-color: ${palette.raised} !important;
      }

      ${assistantProse} :not(pre) > code {
        border-radius: 5px !important;
        background-color: #efeeee !important;
        padding: 0.1em 0.35em !important;
        font-family: var(--mineral-code-font) !important;
        font-size: 0.87em !important;
        line-height: inherit !important;
        box-decoration-break: clone;
      }

      ${assistantProse} pre > code {
        font-family: var(--mineral-code-font) !important;
      }

      ${messageBubble} {
        border-radius: 6px !important;
        padding: 12px 15px !important;
      }

      ${messageText} {
        color: ${detailColors.message} !important;
      }

      ${composerCard} {
        background: ${palette.raised} !important;
        border-color: ${palette.border} !important;
        border-radius: 14px !important;
        corner-shape: round;
        box-shadow: 0 1px 2px rgb(44 40 38 / 6%), 0 2px 4px rgb(44 40 38 / 3%) !important;
      }

      ${composerCard}:focus-within {
        border-color: #d7cdc8 !important;
      }

      ${composerCard} ${composerInput} {
        background-color: transparent !important;
      }

      ${composer} ${composerInput}::placeholder {
        color: ${detailColors.placeholder} !important;
        opacity: 1;
      }

      ${composer} [data-testid="combined-model-selector-model-label"] {
        color: ${palette.foreground} !important;
      }

      ${contextMeter} svg circle:not([stroke-dasharray]) {
        stroke: ${palette.border} !important;
      }

      /* Recolor normal usage while keeping the native amber and red thresholds. */
      ${contextMeter} svg circle[stroke-dasharray][stroke="${palette.mutedForeground}" i] {
        stroke: #a1a1aa !important;
      }

      ${composerActions} > div:first-child {
        background-color: ${palette.foreground} !important;
      }

      ${composerActions}:is(:disabled, [aria-disabled="true"]) {
        opacity: 1 !important;
      }

      ${composerActions}:is(:disabled, [aria-disabled="true"]) > div:first-child {
        background-color: ${detailColors.disabledAction} !important;
      }

      ${composerActions}:not(:disabled, [aria-disabled="true"]):hover > div:first-child {
        background-color: ${detailColors.message} !important;
      }

      ${isDesktop ? `
      @media (min-height: 760px) {
        ${composerCard} ${composerInput} {
          min-height: 76px !important;
        }
      }
      ` : `
      ${mobileWorkspaceStyles}
      @media (max-width: 767px) {
        ${assistantProse},
        ${assistantProse} :is(p, ul, ol),
        ${chatScroll} ${messageText} {
          font-size: 15px !important;
          overflow-wrap: anywhere;
        }

        ${messageBubble} {
          padding: 10px 12px !important;
        }

        ${composerCard} {
          border-radius: 12px !important;
        }

        ${composerCard} ${composerInput} {
          /* Avoid Safari zooming the viewport when a field smaller than 16px receives focus. */
          font-size: 16px !important;
        }
      }
      `}
    }
  `;
  // The unlayered copy preserves normal priority against host styles. The earlier
  // layer preserves Mineral Light's priority for important declarations.
  style.textContent = `
    @layer mineral-workspace, mineral-chat;
    @layer mineral-workspace { ${workspaceStyles} }
    ${workspaceStyles}
  `;
  document.head.appendChild(style);
  const removeCardDetails = installWorkspaceCardDetails(client);
  const removeTurnFooter = installTurnFooter(() => client.i18n.locale);
  const removeModelPickerActions = isDesktop ? installModelPickerActions() : undefined;
  const removeMobileOutline = isDesktop ? undefined : installMobileOutline();
  return () => {
    removeCardDetails();
    removeTurnFooter();
    removeModelPickerActions?.();
    removeMobileOutline?.();
    style.remove();
  };
}

const sidebarWorkspaceRowPrefix = "sidebar-workspace-row-";
const sidebarWorkspaceRow = `[data-testid^="${sidebarWorkspaceRowPrefix}"]`;
const cardDetails = "[data-mineral-card-detail], [data-mineral-card-action]";
const copyHintAttribute = "data-mineral-card-copy-hint";

function installWorkspaceCardDetails({ paseo, i18n }: PluginClientContext): () => void {
  let anchor: Element | null = null;
  let stopped = false;
  const requests = new WeakMap<Element, string>();

  const rememberAnchor = (event: Event) => {
    const target = event.target;
    if (target instanceof Element && !target.closest(workspaceCardSelector)) {
      anchor = target.closest(sidebarWorkspaceRow);
    }
  };

  const addDetails = async (card: Element) => {
    const row = anchor;
    if (!row) return;
    const name = row.querySelector('[data-testid^="sidebar-workspace-title-"]')?.textContent?.trim();
    const cardTitle = card.querySelector(workspaceCardTitleSelector);
    if (!name || cardTitle?.textContent?.trim() !== name) return;
    if (getComputedStyle(card).getPropertyValue("--colors-surface-sidebar").trim() !== palette.sidebar) return;

    const key = row.getAttribute("data-testid")?.slice(sidebarWorkspaceRowPrefix.length);
    const [hostId, id] = key?.split(":") ?? [];
    if (!key || !hostId || !id || requests.get(card) === key) return;
    requests.set(card, key);

    card.querySelectorAll(cardDetails).forEach((detail) => detail.remove());
    const locale = i18n.locale;
    const chinese = /^zh\b/i.test(locale);
    const kebab = row.querySelector('[data-testid^="sidebar-workspace-kebab-"]');
    if (kebab instanceof HTMLElement) {
      const action = document.createElement("button");
      action.type = "button";
      action.setAttribute("data-mineral-card-action", "");
      action.setAttribute("aria-label", chinese ? "工作区操作" : "Workspace actions");
      action.setAttribute("aria-haspopup", "menu");
      action.textContent = "⋯";
      action.addEventListener("click", () => {
        if (!row.isConnected) return;
        const rect = action.getBoundingClientRect();
        row.dispatchEvent(new MouseEvent("contextmenu", {
          bubbles: true,
          cancelable: true,
          button: 2,
          clientX: rect.left + rect.width / 2,
          clientY: rect.bottom,
        }));
      });
      cardTitle.after(action);
    }

    try {
      const workspace = await paseo.workspaces.ref({ kind: "workspace", key, hostId, id }).refresh();
      if (!workspace || workspace.name !== name || stopped || !card.isConnected || requests.get(card) !== key) return;

      const folderValue = card.querySelector('[data-testid="hover-card-workspace-cwd"]');
      const branchValue = card.querySelector('[data-testid="hover-card-workspace-branch"]');
      const folder = folderValue?.parentElement;
      setWorkspaceCardCopyHint(folderValue, workspace.workspaceDirectory);
      setWorkspaceCardCopyHint(branchValue, workspace.gitRuntime?.currentBranch ?? branchValue?.textContent);
      const remote = workspace.gitRuntime?.remoteUrl;
      const repoUrl = remote && URL.canParse(remote) ? new URL(remote) : null;
      const hasWebRemote = repoUrl?.protocol === "https:" && !repoUrl.username && !repoUrl.password;
      const project = hasWebRemote ? document.createElement("a") : document.createElement("span");
      if (project instanceof HTMLAnchorElement && repoUrl) {
        repoUrl.pathname = repoUrl.pathname.replace(/\.git$/, "");
        repoUrl.search = "";
        repoUrl.hash = "";
        project.href = repoUrl.href;
        project.target = "_blank";
        project.rel = "noopener noreferrer";
      }
      const repository = hasWebRemote ? repoUrl.pathname.replace(/^\/+|\/+$/g, "") : "";
      project.textContent = workspace.projectCustomName || repository || workspace.projectDisplayName;
      if (repository && repoUrl) project.title = `${repoUrl.hostname}/${repository}`;
      const projectLabel = workspace.projectKind === "git" ? (chinese ? "仓库" : "Repository") : (chinese ? "项目" : "Project");
      const firstRows = document.createDocumentFragment();
      firstRows.append(makeCardDetail("project", projectLabel, project, folder?.querySelector("svg")));

      const createdAt = Date.parse(workspace.createdAt ?? "");
      if (Number.isFinite(createdAt)) {
        const timestamp = document.createElement("time");
        timestamp.dateTime = new Date(createdAt).toISOString();
        timestamp.title = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(createdAt);
        const minutes = (createdAt - Date.now()) / 60_000;
        const hours = minutes / 60;
        const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });
        timestamp.textContent = Math.abs(minutes) < 60
          ? relative.format(Math.trunc(minutes), "minute")
          : Math.abs(hours) < 24
            ? relative.format(Math.trunc(hours), "hour")
            : relative.format(Math.trunc(hours / 24), "day");
        firstRows.append(makeCardDetail("created", chinese ? "创建于" : "Created", timestamp));
      }
      cardTitle.parentElement?.after(firstRows);

      const target = workspace.githubRuntime?.pullRequest?.baseRefName;
      if (target) {
        const value = document.createElement("span");
        value.textContent = target;
        const branchIcon = branchValue?.parentElement?.querySelector("svg");
        const detail = makeCardDetail("target", chinese ? "PR 目标分支" : "PR target", value, branchIcon);
        card.insertBefore(detail, folder ?? null);
      }
    } catch {
      // The native hover card remains usable if a host disconnects during lookup.
    }
  };

  const observer = new MutationObserver((records) => {
    if (!anchor?.isConnected) return;
    for (const record of records) {
      record.addedNodes.forEach((node) => {
        if (!(node instanceof Element)) return;
        const card = node.matches(workspaceCardSelector) ? node : node.querySelector(workspaceCardSelector);
        if (card) void addDetails(card);
      });
    }
  });
  document.addEventListener("pointerover", rememberAnchor, true);
  document.addEventListener("focusin", rememberAnchor, true);
  observer.observe(document.body, { childList: true, subtree: true });

  return () => {
    stopped = true;
    observer.disconnect();
    document.removeEventListener("pointerover", rememberAnchor, true);
    document.removeEventListener("focusin", rememberAnchor, true);
    document.querySelectorAll(cardDetails).forEach((detail) => detail.remove());
    document.querySelectorAll(`[${copyHintAttribute}]`).forEach((element) => {
      const attribute = element.getAttribute(copyHintAttribute);
      if (attribute) element.removeAttribute(attribute);
      element.removeAttribute(copyHintAttribute);
    });
  };
}

function setWorkspaceCardCopyHint(value: Element | null, fullText?: string | null): void {
  const button = value?.parentElement;
  if (!button || !fullText) return;
  for (const attribute of ["title", "aria-description"]) {
    const target = attribute === "title" ? value : button;
    if (!target || target.hasAttribute(attribute)) continue;
    target.setAttribute(attribute, fullText);
    target.setAttribute(copyHintAttribute, attribute);
  }
}

function makeCardDetail(kind: string, label: string, value: HTMLElement, icon?: SVGElement | null): HTMLElement {
  const row = document.createElement("div");
  row.dataset.mineralCardDetail = kind;
  const leading = document.createElement("span");
  leading.setAttribute("aria-hidden", "true");
  if (icon) leading.append(icon.cloneNode(true));
  const caption = document.createElement("span");
  caption.textContent = label;
  if (!value.title) value.title = value.textContent ?? "";
  row.append(leading, caption, value);
  return row;
}
