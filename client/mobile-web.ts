import { detailColors, mineralPalette as palette } from "./palette";
import { statusStyles } from "./status-styles";

const compactQuery = "(max-width: 767px)";
const outline = "[data-mineral-mobile-outline]";
const visibleOutline = `${outline}:not([hidden])`;
const outlineList = "[data-mineral-outline-list]";
const chatScroll = '[data-testid="agent-chat-scroll"]';
const userMessage = '[data-testid="user-message"]';
const historyRow = "[data-history-row-id]";
const title = '[data-testid="workspace-header-title"]';
const tabsTrigger = '[data-testid="workspace-tab-switcher-trigger"]';
const headerRow = `div:has(> div > ${title}):has(> div > ${tabsTrigger})`;
const header = `div:has(> div > div > ${title}):has(> div > div > ${tabsTrigger})`;
const modelHeader = '[data-testid="agent-controls-model-sheet"]';
const tabSheetAction = '[data-testid="workspace-tab-switcher-new-agent"]';
const sheetContent = `[role="slider"]:has(:is(${modelHeader}, ${tabSheetAction}))`;
const sheetBackground = `div:has(> div > [role="slider"] :is(${modelHeader}, ${tabSheetAction})) > div:first-child`;
const modelSearch = ':is([data-testid="model-search-input"], [data-testid="model-search-all-input"])';
const tabRowMenu = '[data-testid^="workspace-tab-menu-"][data-testid$="-trigger"]';

export const mobileOutlineBaseStyles = `
  ${outline} {
    display: none;
  }
`;

export const mobileWorkspaceStyles = `
  @media ${compactQuery} {
    ${statusStyles}

    ${header} {
      background-color: ${palette.sidebar} !important;
      border-block-end: 1px solid ${palette.border};
    }

    ${headerRow} ${title} {
      color: ${palette.foreground} !important;
      font-size: 15px !important;
      font-weight: 600 !important;
    }

    ${headerRow} [data-testid="workspace-header-subtitle"] {
      color: ${detailColors.secondaryText} !important;
      font-size: 12px !important;
    }

    ${tabsTrigger} > div:first-child {
      background-color: ${palette.surface4} !important;
      border-color: ${palette.border} !important;
      border-radius: 5px !important;
    }

    ${sheetBackground} {
      background-color: ${palette.raised} !important;
      border: 1px solid ${palette.border} !important;
      border-radius: 18px 18px 0 0 !important;
      box-shadow: 0 -4px 18px rgb(44 40 38 / 10%);
    }

    ${sheetContent} div:has(> div > ${tabRowMenu}) {
      margin-inline: 10px;
      border-radius: 8px;
    }

    ${sheetContent} :is(${tabSheetAction}, [data-testid="workspace-tab-switcher-new-terminal"]) {
      min-block-size: 44px;
      border-radius: 8px !important;
    }

    ${modelHeader} {
      margin-inline: 12px;
      border: 1px solid ${palette.border};
      border-radius: 10px;
      background-color: ${palette.background} !important;
    }

    ${modelHeader} ${modelSearch} {
      font-size: 16px !important;
    }

    ${sheetContent} :is([data-testid^="model-row-"], [data-testid^="model-profile-row-"]) {
      min-block-size: 44px;
      border-radius: 8px !important;
    }

    div:has(> ${visibleOutline}) {
      display: flex !important;
      flex-direction: column !important;
    }

    ${visibleOutline} + ${chatScroll} {
      flex: 1;
      min-block-size: 0;
      height: auto !important;
    }

    ${visibleOutline} {
      display: block;
      position: relative;
      z-index: 2;
      flex: none;
      padding-inline: 12px;
      border-block-end: 1px solid ${palette.border};
      background-color: ${palette.background};
      color: ${palette.foreground};
      font: 13px system-ui, sans-serif;
    }

    ${outline} summary {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-block-size: 44px;
      inline-size: fit-content;
      margin-inline-start: auto;
      padding-inline: 10px;
      color: ${detailColors.secondaryText};
      cursor: pointer;
      list-style: none;
    }

    ${outline} summary::-webkit-details-marker {
      display: none;
    }

    ${outline} summary::before {
      content: "";
      inline-size: 15px;
      block-size: 2px;
      border-radius: 1px;
      background-color: currentColor;
      box-shadow: 0 -5px currentColor, 0 5px currentColor;
    }

    ${outlineList} {
      position: absolute;
      inset-block-start: 100%;
      inset-inline-end: 10px;
      box-sizing: border-box;
      inline-size: min(calc(100% - 20px), 22rem);
      max-block-size: min(45dvh, 22rem);
      overflow-y: auto;
      overscroll-behavior: contain;
      margin: 0;
      padding: 5px;
      list-style: none;
      border: 1px solid ${palette.border};
      border-radius: 12px;
      background-color: ${palette.background};
      box-shadow: 0 5px 18px rgb(44 40 38 / 14%);
    }

    ${outlineList} button {
      display: block;
      inline-size: 100%;
      min-block-size: 44px;
      padding: 8px 10px;
      border: 0;
      border-radius: 7px;
      background-color: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      overflow-wrap: anywhere;
      cursor: pointer;
    }

    ${outlineList} button:is([aria-current="location"], :focus-visible, :active) {
      background-color: ${palette.sidebarSelected};
    }
  }
`;

export function installMobileOutline(): () => void {
  const compact = window.matchMedia(compactQuery);
  let scroller: HTMLElement | undefined;
  let frame = 0;
  let entries: { row: HTMLElement; button: HTMLButtonElement }[] = [];
  const details = document.createElement("details");
  details.setAttribute("data-mineral-mobile-outline", "");
  details.hidden = true;
  const summary = document.createElement("summary");
  const list = document.createElement("ol");
  list.setAttribute("data-mineral-outline-list", "");
  details.append(summary, list);

  const isChinese = () => document.documentElement.lang.toLowerCase().startsWith("zh");

  function updateCurrent() {
    if (!scroller || !details.open) return;
    const anchor = scroller.getBoundingClientRect().top + 20;
    const entry = entries.findLast(({ row }) => row.getBoundingClientRect().top <= anchor)
      ?? entries[0];
    for (const item of entries) {
      if (item === entry) item.button.setAttribute("aria-current", "location");
      else item.button.removeAttribute("aria-current");
    }
  }

  function refresh() {
    frame = 0;
    const visible = compact.matches
      ? Array.from(document.querySelectorAll<HTMLElement>(chatScroll)).find(
          (element) => element.clientHeight > 0 && element.getBoundingClientRect().width > 0,
        )
      : undefined;

    if (scroller !== visible) {
      scroller?.removeEventListener("scroll", updateCurrent);
      details.remove();
      details.open = false;
      scroller = visible;
      scroller?.addEventListener("scroll", updateCurrent, { passive: true });
    }

    const rows = Array.from(scroller?.querySelectorAll<HTMLElement>(userMessage) ?? [])
      .map((message) => ({ message, row: message.closest<HTMLElement>(historyRow) ?? message }));
    details.hidden = rows.length < 2;
    if (details.hidden || !scroller) {
      details.remove();
      details.open = false;
      entries = [];
      list.replaceChildren();
      return;
    }

    summary.textContent = isChinese() ? "聊天目录" : "Chat outline";
    if (details.nextElementSibling !== scroller) scroller.before(details);
    if (!details.open) return;
    if (entries.length !== rows.length || entries.some(({ row }, index) => row !== rows[index].row)) {
      const items = document.createDocumentFragment();
      entries = rows.map(({ message, row }) => {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        const text = message.querySelector('[data-message-text="true"]')?.textContent
          ?.replace(/\s+/g, " ").trim();
        button.textContent = text ? text.slice(0, 120) : (isChinese() ? "附件消息" : "Attachment message");
        button.addEventListener("click", () => {
          if (!scroller || !scroller.contains(row)) return;
          const offset = row.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
          const deltaY = offset - 12;
          // Let Paseo treat an upward jump as reading history while a reply streams.
          if (deltaY < 0) scroller.dispatchEvent(new WheelEvent("wheel", { deltaY }));
          details.open = false;
          summary.focus({ preventScroll: true });
          scroller.scrollTo({ top: scroller.scrollTop + deltaY, behavior: "instant" });
        });
        item.append(button);
        items.append(item);
        return { row, button };
      });
      list.replaceChildren(items);
    }
    updateCurrent();
  }

  function scheduleRefresh() {
    if (!frame) frame = window.requestAnimationFrame(refresh);
  }

  const relevant = `${chatScroll}, ${userMessage}`;
  const observer = new MutationObserver((records) => {
    if (!compact.matches) return;
    const changed = records.some((record) =>
      [...Array.from(record.addedNodes), ...Array.from(record.removedNodes)].some(
        (node) => node instanceof HTMLElement && (node.matches(relevant) || node.querySelector(relevant)),
      )
    );
    if (changed) scheduleRefresh();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  compact.addEventListener("change", scheduleRefresh);
  details.addEventListener("toggle", scheduleRefresh);
  const closeOnOutsidePress = (event: PointerEvent) => {
    if (details.open && event.target instanceof Node && !details.contains(event.target)) details.open = false;
  };
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !details.open) return;
    details.open = false;
    summary.focus({ preventScroll: true });
  };
  document.addEventListener("pointerdown", closeOnOutsidePress);
  details.addEventListener("keydown", closeOnEscape);
  scheduleRefresh();

  return () => {
    observer.disconnect();
    compact.removeEventListener("change", scheduleRefresh);
    details.removeEventListener("toggle", scheduleRefresh);
    document.removeEventListener("pointerdown", closeOnOutsidePress);
    details.removeEventListener("keydown", closeOnEscape);
    scroller?.removeEventListener("scroll", updateCurrent);
    if (frame) window.cancelAnimationFrame(frame);
    details.remove();
  };
}
