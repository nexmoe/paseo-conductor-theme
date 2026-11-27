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
const rewind = '[data-testid="rewind-menu-trigger"]';
const forkMenu = ':is([data-testid="assistant-fork-menu-content"], [data-testid="assistant-fork-menu-content-content"])';
const turnActions = "[data-mineral-turn-actions]";
const turnTiming = "[data-mineral-turn-timing]";
const originalTiming = "[data-mineral-host-timing]";
const filesButton = "[data-mineral-turn-files]";
const filesPanel = "[data-mineral-turn-file-list]";
const resetAction = "[data-mineral-reset-chat]";
const dockedRecap = "[data-mineral-recap-docked]";

const fileIcon = "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6 M12 11v6 M9 14h6";
const imageFileIcon = "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6 M4 17l5-4 4 3 3-2 4 3";
const undoIcon = "M9 14 4 9l5-5 M4 9h10a5 5 0 1 1 0 10h-3";

function icon(path: string) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.75");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const line = document.createElementNS(svg.namespaceURI!, "path");
  line.setAttribute("d", path);
  svg.append(line);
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
const fileGlyph = (path: string) => icon(/\.(avif|gif|jpe?g|png|svg|webp)$/i.test(path) ? imageFileIcon : fileIcon);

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
  button.append(files.length === 1 ? fileGlyph(files[0]!.path) : icon(fileIcon), text(label, "filename"), ...counts(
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
    if (dock.fork) {
      const { button, label } = dock.fork;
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
          dock = { container, nativeTiming, timing, ...(fork && { fork: { button: fork, label: fork.getAttribute("aria-label") } }) };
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
    const rewindButton = activeMenu && docks.get(activeMenu)?.rewind;
    if (!menu || !rewindButton?.isConnected || !activeMenu?.querySelector(`${more}[aria-expanded="true"]`)) return;
    if (getComputedStyle(menu).getPropertyValue("--colors-surface-sidebar").trim() !== mineralPalette.sidebar) return;
    if (menu.querySelector(resetAction)) return;
    const action = document.createElement("button");
    action.type = "button";
    action.tabIndex = -1;
    action.dataset.mineralResetChat = "";
    action.dataset.menuItem = "true";
    action.setAttribute("role", "menuitem");
    action.append(icon(undoIcon), text(chinese() ? "重置对话" : "Reset chat", "action-label"));
    action.addEventListener("click", () => {
      const trigger = activeMenu?.querySelector<HTMLElement>(more);
      if (!trigger?.isConnected || !rewindButton.isConnected) return;
      trigger.click();
      requestAnimationFrame(() => {
        if (abort.signal.aborted || !rewindButton.isConnected) return;
        rewindButton.scrollIntoView({ block: "nearest" });
        rewindButton.click();
      });
    });
    const lastFork = menu.querySelector('[data-testid="assistant-fork-menu-new-workspace"]');
    if (lastFork) lastFork.after(action);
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
  };
}

export const turnFooterBaseStyles = `
  ${turnTiming}, ${filesButton}, ${resetAction} { display: none; }
`;

export const turnFooterStyles = `
  ${turnActions} {
    align-items: center !important;
    gap: 8px !important;
    flex-wrap: wrap;
    min-height: 24px !important;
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
    display: inline-block;
    order: 1;
    color: var(--colors-foreground-muted);
    font-size: 13px;
    line-height: 20px;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  ${turnActions} > :not(${turnTiming}, ${originalTiming}, ${filesButton}, ${filesPanel}) {
    order: 2;
    flex-shrink: 0;
  }

  ${turnActions} ${more} {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    background: ${mineralPalette.raised} !important;
    border-radius: 5px !important;
    color: ${mineralPalette.foreground};
  }
  ${turnActions} ${more}:is(:hover, [aria-expanded="true"]) {
    background: ${mineralPalette.control} !important;
  }
  ${turnActions} ${more} svg { display: none; }
  ${turnActions} ${more}::before {
    content: "⋯" / "";
    font: 700 17px/1 system-ui;
  }

  ${filesButton} {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-inline-size: 0;
    max-inline-size: min(260px, 100%);
    min-block-size: 22px;
    padding: 1px 6px;
    border: 1px solid var(--colors-border);
    border-radius: 5px;
    background: transparent;
    color: var(--colors-foreground-muted);
    font: inherit;
    font-size: 13px;
    line-height: 18px;
    cursor: pointer;
  }
  ${filesButton}:is(:hover, [aria-expanded="true"]) { background: ${mineralPalette.raised}; }
  ${filesButton}:focus-visible { outline: 2px solid ${mineralPalette.ring}; outline-offset: 1px; }
  ${filesButton} svg, ${filesPanel} svg {
    color: var(--colors-status-success);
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
    font-family: ui-monospace, monospace;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  [data-mineral-turn-part="added"] { color: var(--colors-status-success); }
  [data-mineral-turn-part="removed"] { color: var(--colors-status-danger); }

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

  ${resetAction} {
    display: flex;
    align-items: center;
    align-self: stretch;
    gap: 8px;
    min-block-size: 32px;
    border: 0;
    color: ${mineralPalette.foreground};
    background: transparent;
    font: inherit;
    font-size: 14px;
    text-align: start;
    cursor: pointer;
  }
`;
