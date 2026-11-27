import { Platform } from "react-native";
import { recapSchema, type Recap } from "../shared/recap";
import { mineralPalette } from "./palette";

export const turnFooter = '[data-testid="turn-footer"]';
const chat = '[data-testid="agent-chat-scroll"]';
const row = '[data-history-row-id]';
const reply = '[data-testid="assistant-message"]';
const prompt = '[data-testid="user-message"]';
const recapSource = "[data-mineral-recap]";
const timingLabel = '[data-testid="turn-footer-timing-label"]';
const more = '[data-testid="assistant-fork-menu-trigger"]';
const metrics = '[data-testid="turn-metrics-trigger"]';
const nativeActions = "[data-mineral-native-turn-actions]";
const nativeCopy = "[data-mineral-native-turn-copy]";
const nativeMore = "[data-mineral-native-turn-more]";
const nativeMetrics = "[data-mineral-native-turn-metrics]";
const turnMoreIcon = "[data-mineral-turn-more-icon]";
const turnMenu = "[data-mineral-turn-menu]";
const turnMenuItem = "[data-mineral-turn-menu-item]";
const turnMenuContent = "[data-mineral-turn-menu-content]";
const rewind = '[data-testid="rewind-menu-trigger"]';
const forkMenu = ':is([data-testid="assistant-fork-menu-content"], [data-testid="assistant-fork-menu-content-content"])';
const styledMenu = `:root ${forkMenu}${turnMenu}:is([data-menu-surface="true"], [data-testid])`;
const turnActions = "[data-mineral-turn-actions]";
const turnTiming = "[data-mineral-turn-timing]";
const originalTiming = "[data-mineral-host-timing]";
const filesButton = "[data-mineral-turn-files]";
const filesPanel = "[data-mineral-turn-file-list]";
const resetAction = "[data-mineral-reset-chat]";
const dockedRecap = "[data-mineral-recap-docked]";

const svgNamespace = "http://www.w3.org/2000/svg";
const documentShape = "M5 2h9l5 5v15H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm8 1.5V8h4.5";
const documentLines = "M8 11h7m-7 4h7m-7 4h5";
const pictureLines = "m6.8 18 3.3-3.1 2.2 1.8 2.8-3 1.8 1.5M8.2 10.8h.1";
const tabIcon = "M20 4H4a2 2 0 0 0-2 2v15l4-3h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2ZM8 11h8m-4-4v8";
const workspaceIcon = "M12 22v-6.2a4 4 0 0 0-1.2-2.8L3 5m0 5V3h7m4 6 7-6m-7 0h7v7";
const undoIcon = "M8 14 2.5 9 8 4M3 9h12a5 5 0 0 1 0 10h-3";

function icon(path: string) {
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.75");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const line = document.createElementNS(svgNamespace, "path");
  line.setAttribute("d", path);
  svg.append(line);
  return svg;
}

function dotsIcon() {
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("data-mineral-turn-more-icon", "");
  for (const x of [5.5, 10, 14.5]) {
    const dot = document.createElementNS(svgNamespace, "circle");
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", "10");
    dot.setAttribute("r", "1.05");
    svg.append(dot);
  }
  return svg;
}

function text(value: string, part: string) {
  const span = document.createElement("span");
  span.dataset.mineralTurnPart = part;
  span.textContent = value;
  return span;
}

function counts(added: number, removed: number) {
  return [text(`+${added}`, "added"), text(`-${removed}`, "removed")];
}

function readRecap(raw: string | null) {
  if (!raw) return;
  try {
    const parsed = recapSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

const basename = (path: string) => path.split(/[\\/]/).at(-1) ?? path;
function fileGlyph(path: string) {
  const svg = icon(/\.(avif|gif|jpe?g|png|svg|webp)$/i.test(path) ? pictureLines : documentLines);
  const sheet = document.createElementNS(svgNamespace, "path");
  sheet.setAttribute("d", documentShape);
  sheet.setAttribute("fill", "currentColor");
  sheet.setAttribute("fill-rule", "evenodd");
  sheet.setAttribute("stroke", "none");
  const detail = svg.firstElementChild;
  detail?.setAttribute("stroke", "white");
  detail?.setAttribute("stroke-width", "1.7");
  svg.prepend(sheet);
  return svg;
}

function makeFilesControl(data: Recap, chinese: boolean, closeOpenPanel: () => void) {
  const { files } = data;
  const fileCount = chinese ? `${files.length} 个文件` : `${files.length} ${files.length === 1 ? "file" : "files"}`;
  const title = chinese ? "本轮改动" : "Files changed this turn";
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.mineralTurnFiles = "";
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-label", `${title} · ${fileCount}`);
  button.title = files.length === 1 ? files[0]!.path : title;
  const label = files.length === 1 ? basename(files[0]!.path) : fileCount;
  button.append(fileGlyph(files.length === 1 ? files[0]!.path : ""), text(label, "filename"), ...counts(
    files.reduce((sum, file) => sum + file.added, 0),
    files.reduce((sum, file) => sum + file.removed, 0),
  ));

  const panel = document.createElement("div");
  panel.dataset.mineralTurnFileList = "";
  panel.setAttribute("popover", "auto");
  panel.setAttribute("role", "region");
  panel.setAttribute("aria-label", title);
  const list = document.createElement("ul");
  for (const file of files) {
    const entry = document.createElement("li");
    const filename = text(file.path, "filename");
    filename.title = file.path;
    entry.append(fileGlyph(file.path), filename, ...counts(file.added, file.removed));
    list.append(entry);
  }
  panel.append(list);
  if (data.commands) {
    const commands = chinese ? `${data.commands} 条命令` : `${data.commands} ${data.commands === 1 ? "command" : "commands"}`;
    const failed = data.failed.length;
    const summary = failed ? `${commands} · ${chinese ? `${failed} 条失败` : `${failed} failed`}` : commands;
    panel.append(text(summary, "commands"));
    for (const failure of data.failed) panel.append(text(failure.command, "failure"));
  }

  button.addEventListener("click", () => {
    if (panel.matches(":popover-open")) {
      panel.hidePopover();
      return;
    }
    closeOpenPanel();
    panel.showPopover();
    const anchor = button.getBoundingClientRect();
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const page = document.documentElement;
    const x = Math.max(8, Math.min(anchor.left, page.clientWidth - width - 8));
    const y = anchor.bottom + height + 12 <= page.clientHeight
      ? anchor.bottom + 4
      : Math.max(8, anchor.top - height - 4);
    panel.style.left = `${x}px`;
    panel.style.top = `${y}px`;
  });
  panel.addEventListener("toggle", () => {
    button.setAttribute("aria-expanded", String(panel.matches(":popover-open")));
  });
  return { button, panel };
}

type Group = { footer: HTMLElement; recap?: HTMLElement; rewind?: HTMLElement };
type Dock = {
  container: HTMLElement;
  nativeTiming: HTMLElement | null;
  fork?: { button: HTMLElement; label: string | null };
  native: Array<[Element, string]>;
  timing: HTMLElement;
  source?: HTMLElement;
  key?: string;
  files?: ReturnType<typeof makeFilesControl>;
  rewind?: HTMLElement;
};

function completedTurns(scroll: HTMLElement): Group[] {
  type Turn = { footers: HTMLElement[]; rewind?: HTMLElement; recap?: HTMLElement };
  const turns: Turn[] = [];
  const byMessage = new Map<string, Turn>();
  const recaps: Array<{ source: HTMLElement; target: Turn; older?: Turn }> = [];
  let current: Turn = { footers: [] };
  let previous: Turn | undefined;
  let hasReply = false;
  let virtualIndex: number | undefined;
  const advance = () => {
    turns.push(current);
    if (current.footers.length) previous = current;
    current = { footers: [] };
    hasReply = false;
  };

  const rememberMessage = (element: Element | null) => {
    const message = element?.getAttribute("data-message-id");
    if (!message) return;
    byMessage.set(message, current);
    byMessage.set(message.replace(/:(?:segment|block):.+$/, ""), current);
  };
  const selectors = `:is(${prompt},${reply},${recapSource},${turnFooter},${row}[data-index],${row}[data-message-id])`;
  for (const element of Array.from(scroll.querySelectorAll<HTMLElement>(selectors))) {
    if (element.closest(chat) !== scroll) continue;
    if (element.matches(row)) {
      const value = element.getAttribute("data-index");
      if (value !== null) {
        const index = Number(value);
        if (virtualIndex !== undefined && index > virtualIndex + 1) {
          advance();
          previous = undefined;
        }
        virtualIndex = index;
      }
      if (!element.querySelector(prompt)) rememberMessage(element);
    } else if (element.matches(prompt)) {
      advance();
      current.rewind = element.querySelector<HTMLElement>(rewind) ?? undefined;
      rememberMessage(element.closest(row));
    } else if (element.matches(reply)) {
      hasReply = true;
    } else if (element.matches(recapSource)) {
      recaps.push({ source: element, target: current, older: hasReply || current.footers.length ? undefined : previous });
    } else if (!element.querySelector('[data-testid="turn-working-indicator"]')) {
      current.footers.push(element);
    }
  }
  turns.push(current);

  for (const { source, target, older } of recaps) {
    const anchor = source.dataset.mineralRecapAfter;
    // Older versions could append a recap immediately after the next queued prompt.
    const turn = anchor ? byMessage.get(anchor) : older?.footers.length && !older.recap ? older : target;
    if (turn) turn.recap = source;
  }

  return turns.flatMap(({ footers, rewind, recap }) => footers.map((footer, i) => ({
    footer,
    rewind,
    recap: i === footers.length - 1 ? recap : undefined,
  })));
}

// Keep the host's buttons and handlers in place while giving each slot its own layout.
function childUnder(parent: Element, element: Element | null): Element | null {
  while (element && element.parentElement !== parent) element = element.parentElement;
  return element;
}

function markNativeActions(container: HTMLElement, footer: HTMLElement, timing: HTMLElement | null, fork: HTMLElement | null) {
  const group = Array.from(container.children).find((child) => child !== timing && (
    (fork && child.contains(fork)) || child.querySelector("button, [role=button]")
  ));
  if (!group) return [];
  const moreSlot = childUnder(group, fork);
  const statsSlot = childUnder(group, footer.querySelector(metrics));
  const copySlot = Array.from(group.children).find((child) => child !== moreSlot && child !== statsSlot && (
    child.matches("button, [role=button]") || child.querySelector("button, [role=button]")
  ));
  const slots: Array<[Element, string]> = [[group, "data-mineral-native-turn-actions"]];
  if (moreSlot) slots.push([moreSlot, "data-mineral-native-turn-more"]);
  if (statsSlot) slots.push([statsSlot, "data-mineral-native-turn-metrics"]);
  if (copySlot) slots.push([copySlot, "data-mineral-native-turn-copy"]);
  for (const [node, name] of slots) node.setAttribute(name, "");
  return slots;
}

function styleMenuItem(item: Element, label: string, shape: string) {
  if (item.hasAttribute("data-mineral-turn-menu-item")) return;
  const content = document.createElement("span");
  content.dataset.mineralTurnMenuContent = "";
  content.append(icon(shape), text(label, "action-label"));
  item.append(content);
  item.setAttribute("data-mineral-turn-menu-item", "");
}

export function installTurnFooter(getLocale: () => string): () => void {
  if (Platform.OS !== "web" || typeof document === "undefined" || typeof HTMLElement.prototype.showPopover !== "function") return () => {};
  const docks = new Map<HTMLElement, Dock>();
  const abort = new AbortController();
  const options = { signal: abort.signal, capture: true };
  let activeMenu: HTMLElement | undefined;
  let frame = 0;

  const chinese = () => /^zh(?:-|$)/i.test(getLocale());
  const closeOpenPanel = () => {
    document.querySelector<HTMLElement>(`${filesPanel}:popover-open`)?.hidePopover();
  };
  const removeDock = (dock: Dock) => {
    dock.container.removeAttribute("data-mineral-turn-actions");
    dock.nativeTiming?.removeAttribute("data-mineral-host-timing");
    for (const [node, name] of dock.native) node.removeAttribute(name);
    if (dock.fork) {
      const { button, label } = dock.fork;
      button.querySelector(turnMoreIcon)?.remove();
      if (label === null) button.removeAttribute("aria-label");
      else button.setAttribute("aria-label", label);
    }
    dock.timing.remove();
    dock.source?.removeAttribute("data-mineral-recap-docked");
    dock.files?.panel.remove();
    dock.files?.button.remove();
  };

  const sync = () => {
    frame = 0;
    const mounted = new Set<HTMLElement>();
    for (const scroll of Array.from(document.querySelectorAll<HTMLElement>(chat))) {
      if (getComputedStyle(scroll).getPropertyValue("--colors-surface-sidebar").trim() !== mineralPalette.sidebar) continue;
      for (const { footer, recap, rewind: rewindButton } of completedTurns(scroll)) {
        const nativeTiming = footer.querySelector<HTMLElement>(timingLabel)?.parentElement ?? null;
        const fork = footer.querySelector<HTMLElement>(more);
        const container = nativeTiming?.parentElement ?? fork?.parentElement?.parentElement ?? null;
        if (!container) continue;
        mounted.add(footer);
        let dock = docks.get(footer);
        if (!dock || dock.container !== container || dock.nativeTiming !== nativeTiming || (dock.fork?.button ?? null) !== fork) {
          if (dock) removeDock(dock);
          const timing = document.createElement("span");
          timing.dataset.mineralTurnTiming = "";
          container.prepend(timing);
          const native = markNativeActions(container, footer, nativeTiming, fork);
          fork?.append(dotsIcon());
          dock = { container, nativeTiming, timing, native, ...(fork && { fork: { button: fork, label: fork.getAttribute("aria-label") } }) };
          docks.set(footer, dock);
          container.dataset.mineralTurnActions = "";
          nativeTiming?.setAttribute("data-mineral-host-timing", "");
        }
        dock.rewind = rewindButton;
        const moreLabel = chinese() ? "回合操作" : "Turn actions";
        if (fork && fork.getAttribute("aria-label") !== moreLabel) fork.setAttribute("aria-label", moreLabel);
        const labels = Array.from(nativeTiming?.children ?? [], (label) => label.textContent?.trim() ?? "");
        if (labels.length > 1) {
          labels[0] = labels[0]!.replace(/^(?:Worked for|工作了)\s+/i, "");
        }
        const time = labels.filter(Boolean).join(" · ");
        if (dock.timing.textContent !== time) dock.timing.textContent = time;
        const raw = recap?.getAttribute("data-mineral-recap") ?? "";
        const key = `${getLocale()}|${raw}`;
        if (dock.source === recap && dock.key === key) continue;
        dock.source?.removeAttribute("data-mineral-recap-docked");
        dock.files?.panel.remove();
        dock.files?.button.remove();
        dock.files = undefined;
        dock.source = recap;
        dock.key = key;
        const data = readRecap(raw);
        if (!recap || !data?.files.length) continue;
        dock.files = makeFilesControl(data, chinese(), closeOpenPanel);
        container.prepend(dock.files.button, dock.files.panel);
        recap.dataset.mineralRecapDocked = "";
      }
    }
    for (const [footer, dock] of docks) {
      if (mounted.has(footer)) continue;
      removeDock(dock);
      docks.delete(footer);
    }
    const menu = document.querySelector<HTMLElement>(forkMenu);
    const dock = activeMenu && docks.get(activeMenu);
    if (!dock) return;
    const trigger = dock.fork?.button;
    if (!menu || !dock || !trigger?.matches('[aria-expanded="true"]')) return;
    if (getComputedStyle(menu).getPropertyValue("--colors-surface-sidebar").trim() !== mineralPalette.sidebar) return;
    menu.setAttribute("data-mineral-turn-menu", "");
    const forkTab = menu.querySelector('[data-testid="assistant-fork-menu-new-tab"]');
    const forkWorkspace = menu.querySelector('[data-testid="assistant-fork-menu-new-workspace"]');
    if (forkTab) styleMenuItem(forkTab, chinese() ? "分叉到新标签页" : "Fork to new tab", tabIcon);
    if (forkWorkspace) styleMenuItem(forkWorkspace, chinese() ? "分叉到新工作区" : "Fork to new workspace", workspaceIcon);
    const currentReset = menu.querySelector<HTMLButtonElement>(resetAction);
    const rewindButton = dock.rewind;
    if (currentReset) {
      currentReset.disabled = !rewindButton?.isConnected;
      currentReset.dataset.menuDisabled = String(currentReset.disabled);
      return;
    }
    const action = document.createElement("button");
    action.type = "button";
    action.tabIndex = -1;
    action.disabled = !rewindButton?.isConnected;
    action.dataset.mineralResetChat = "";
    action.dataset.menuItem = "true";
    action.dataset.menuDisabled = String(action.disabled);
    action.setAttribute("role", "menuitem");
    styleMenuItem(action, chinese() ? "重置对话" : "Reset chat", undoIcon);
    action.addEventListener("click", () => {
      const currentRewind = dock.rewind;
      if (!trigger.isConnected || !currentRewind?.isConnected) return;
      trigger.click();
      requestAnimationFrame(() => {
        if (abort.signal.aborted || !currentRewind.isConnected) return;
        currentRewind.scrollIntoView({ block: "nearest" });
        currentRewind.click();
      });
    });
    if (forkWorkspace) forkWorkspace.after(action);
    else menu.append(action);
  };

  const schedule = () => { frame ||= requestAnimationFrame(sync); };
  const observer = new MutationObserver(schedule);
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["aria-expanded", "data-mineral-recap"] });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
  document.addEventListener("click", (event) => {
    const target = event.target;
    const button = target instanceof Element ? target.closest(more) : null;
    if (button) activeMenu = button.closest<HTMLElement>(turnFooter) ?? undefined;
  }, options);
  document.addEventListener("scroll", (event) => {
    if (event.target instanceof Element && event.target.closest(filesPanel)) return;
    closeOpenPanel();
  }, options);
  window.addEventListener("resize", closeOpenPanel, options);
  schedule();

  return () => {
    observer.disconnect();
    abort.abort();
    cancelAnimationFrame(frame);
    docks.forEach(removeDock);
    document.querySelectorAll(resetAction).forEach((action) => action.remove());
    document.querySelectorAll(turnMenuContent).forEach((content) => content.remove());
    document.querySelectorAll(turnMenuItem).forEach((item) => item.removeAttribute("data-mineral-turn-menu-item"));
    document.querySelectorAll(turnMenu).forEach((menu) => menu.removeAttribute("data-mineral-turn-menu"));
  };
}

export const turnFooterBaseStyles = `
  ${turnTiming}, ${filesButton}, ${resetAction}, ${turnMoreIcon}, ${turnMenuContent} { display: none; }
`;

export const turnFooterStyles = `
  ${turnActions} {
    --mineral-turn-muted: #8e8885;
    display: grid !important;
    grid-template-columns: minmax(0, max-content) minmax(0, max-content) auto auto;
    grid-template-rows: minmax(20px, auto);
    align-items: center !important;
    justify-content: start;
    gap: 0 !important;
    min-height: 20px !important;
    font: 400 12px/16px system-ui, sans-serif;
  }

  ${turnActions} > ${originalTiming},
  ${dockedRecap},
  ${turnTiming}:empty { display: none !important; }

  ${row} > :has(${dockedRecap}):not(:has(${turnFooter})) {
    padding-block: 0 !important;
    margin-block: 0 !important;
    min-block-size: 1px;
  }

  ${turnTiming} {
    display: block;
    grid-area: 1 / 2;
    margin-inline-end: 8px;
    color: var(--mineral-turn-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  ${nativeActions} { display: contents !important; }
  ${nativeCopy} { grid-area: 1 / 3; }
  ${nativeMore} { grid-area: 1 / 4; }
  ${nativeCopy}, ${nativeMore} { flex-shrink: 0; }
  ${nativeCopy}:is(button, [role=button]),
  ${nativeCopy} :is(button, [role=button]),
  ${turnActions} ${more} {
    box-sizing: border-box;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 20px !important;
    height: 20px !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    border-radius: 4px !important;
  }

  ${turnActions} ${nativeMore} { margin-inline-start: 4px !important; }

  ${nativeCopy} svg {
    width: 15px;
    height: 15px;
    color: var(--mineral-turn-muted) !important;
    stroke: currentColor !important;
  }
  ${nativeCopy}:is(:hover, :focus-visible) svg { color: ${mineralPalette.foreground} !important; }

  ${turnActions} ${more} {
    color: ${mineralPalette.foreground};
    background: #fafaf9 !important;
  }
  ${turnActions} ${more}:hover { background: #f4f3f2 !important; }
  ${turnActions} ${more}[aria-expanded="true"] { background: #fafaf9 !important; }
  ${turnActions} ${more} svg:not(${turnMoreIcon}) { display: none; }
  ${turnActions} ${turnMoreIcon} {
    display: block;
    width: 20px !important;
    height: 20px !important;
    fill: currentColor;
  }

  /* Put Paseo's existing stats hover target over the time, without a fifth icon. */
  ${nativeMetrics} {
    grid-area: 1 / 2;
    z-index: 1;
    align-self: stretch !important;
    justify-self: stretch !important;
    margin-inline-end: 8px;
    background: transparent !important;
  }
  ${nativeMetrics} [data-testid="turn-metrics-trigger"],
  ${nativeMetrics}[data-testid="turn-metrics-trigger"] {
    inline-size: 100% !important;
    block-size: 100% !important;
    padding: 0 !important;
  }
  ${nativeMetrics} svg { visibility: hidden; }

  ${filesButton} {
    grid-area: 1 / 1;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-inline-size: 0;
    max-inline-size: 260px;
    height: 20px;
    margin-inline-end: 15.5px;
    padding: 0 6px 0 5px;
    border: 1px solid #e7e7e7;
    border-radius: 4px;
    background: #fff;
    color: var(--mineral-turn-muted);
    font: inherit;
    cursor: pointer;
  }
  ${filesButton}:is(:hover, [aria-expanded="true"]) { background: #fafaf9; }
  ${filesButton}:focus-visible { outline: 2px solid ${mineralPalette.ring}; outline-offset: 1px; }
  ${filesButton} svg, ${filesPanel} svg {
    width: 14px;
    height: 14px;
    color: #00c950;
    flex-shrink: 0;
  }
  [data-mineral-turn-part="filename"] {
    min-inline-size: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  [data-mineral-turn-part="added"], [data-mineral-turn-part="removed"] {
    flex-shrink: 0;
    font: 400 10px/14px ui-monospace, "SF Mono", monospace;
    font-variant-numeric: tabular-nums;
  }
  [data-mineral-turn-part="added"] { color: #16a249; }
  [data-mineral-turn-part="removed"] { color: #dc2828; }

  ${filesPanel} {
    position: fixed;
    inset: auto;
    margin: 0;
    box-sizing: border-box;
    inline-size: min(340px, calc(100vw - 16px));
    max-block-size: min(300px, calc(100vh - 16px));
    overflow: auto;
    padding: 4px;
    color: ${mineralPalette.foreground};
    background: ${mineralPalette.background};
    border: 1px solid ${mineralPalette.border};
    border-radius: 9px;
    box-shadow: 0 2px 6px rgb(44 40 38 / 12%), 0 6px 20px rgb(44 40 38 / 10%);
    font-size: 13px;
  }
  ${filesPanel} ul { margin: 0; padding: 0; list-style: none; }
  ${filesPanel} li {
    display: grid;
    grid-template-columns: 16px minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 6px;
    min-block-size: 28px;
    padding-inline: 6px;
  }
  ${filesPanel} [data-mineral-turn-part="commands"],
  ${filesPanel} [data-mineral-turn-part="failure"] {
    display: block;
    padding: 5px 6px;
    color: ${mineralPalette.mutedForeground};
    overflow-wrap: anywhere;
  }
  ${filesPanel} [data-mineral-turn-part="failure"] { color: var(--colors-status-danger); }

  ${styledMenu} {
    box-sizing: border-box !important;
    width: min(197px, calc(100vw - 16px)) !important;
    min-width: 0 !important;
    max-width: calc(100vw - 16px) !important;
    margin-block-start: -1px;
    padding: 4px !important;
    overflow: hidden !important;
    color: #2c2826 !important;
    background: #fff !important;
    border: 1px solid #f3f3f2 !important;
    border-radius: 9px !important;
    corner-shape: round;
    box-shadow: 0 1px 2px rgb(44 40 38 / 15%), 0 3px 5px rgb(44 40 38 / 13%) !important;
  }

  ${styledMenu} ${turnMenuItem} {
    box-sizing: border-box !important;
    display: flex !important;
    align-items: center !important;
    min-block-size: 32px !important;
    margin: 0 !important;
    padding: 0 8px !important;
    border: 0 !important;
    border-radius: 5px !important;
    background: #fff !important;
    color: #2c2826 !important;
    font: 400 14px/20px system-ui, sans-serif !important;
    text-align: start;
  }

  ${styledMenu} ${turnMenuItem}:not(:disabled, [aria-disabled="true"]):is(:hover, :focus-visible) {
    background: #fafaf9 !important;
  }
  ${turnMenuItem} > :not(${turnMenuContent}) { display: none !important; }
  ${styledMenu} ${turnMenuContent} {
    display: flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
  }
  ${turnMenuContent} svg { width: 14px; height: 14px; flex-shrink: 0; }
  ${styledMenu} ${resetAction}:disabled { opacity: 0.45; }

  @media (max-width: 450px) {
    ${filesButton} { margin-inline-end: 7px; }
    ${turnTiming}, ${nativeMetrics} { margin-inline-end: 4px; }
  }
`;
