import { detailColors, mineralPalette as palette } from "./palette";

const search = ':is([data-testid="model-search-input"], [data-testid="model-search-all-input"])';
const nativePopover = '[data-testid="combobox-desktop-container"][role="dialog"]';
const picker = `${nativePopover}:has(${search})`;
const modelTrigger = '[data-testid="combined-model-selector"]';
const composer = '[data-testid="message-input-root"]';
const effortTrigger = '[data-testid="agent-thinking-selector"]';
const providerSettings = '[data-testid^="selector-header-settings-"]';
const actionArea = "data-mineral-model-actions";
const actionRow = "data-mineral-model-action";
const editAction = "data-mineral-edit-profiles";
const effortMenu = "data-mineral-effort-menu";
const modelRows = ':is([data-testid^="model-row-"], [data-testid^="model-provider-"])';
const profileRows = '[data-testid^="model-profile-row-"]';
const profileSection = `div:has(> ${profileRows}):not(:has(> ${modelRows}))`;
const profileRowActions = ':is([data-testid^="model-create-profile-"], [data-testid^="model-edit-profile-"], [data-testid^="model-edit-profiles-"])';
const nativeEditProfiles = ':is([data-testid="model-profiles-edit"], [data-testid="model-profiles-empty"]):not(:disabled, [aria-disabled="true"])';
const pickerHeader = `${picker} > div:first-child:has(${search})`;
const searchRow = `${pickerHeader} > div:has(${search})`;
const managementPicker = `${picker}:has(> div:first-child ${providerSettings}:not([aria-disabled="true"])):not(:has(> div:first-child [data-testid="sheet-header-back"]))`;
const managementHeader = `${managementPicker} > div:first-child > div:has(${providerSettings})`;
const editPicker = `${picker}:has(> [${actionArea}] > [${editAction}])`;

export const modelPickerStyles = `
  ${picker} {
    --mineral-picker-shell-inset: 3px;
    --mineral-picker-gutter: calc(var(--mineral-picker-shell-inset) + 2px);
    --mineral-picker-row-inset: 10px;
    --mineral-picker-row-height: 34px;
    --mineral-picker-footer-height: 30px;
    --mineral-picker-footer-space: 0px;
    --mineral-picker-inner-end: var(--mineral-picker-shell-inset);
    --mineral-picker-edge: #eeece9;
    box-sizing: border-box;
    padding: var(--mineral-picker-gutter) !important;
    width: min(360px, calc(100vw - 24px)) !important;
    min-width: 0 !important;
    max-width: calc(100vw - 24px) !important;
    min-height: 0 !important;
    max-height: min(380px, calc(100vh - 32px)) !important;
    border: 1px solid #eeece9 !important;
    border-radius: 12px !important;
    background: #faf9f7 !important;
    box-shadow: 0 1px 2px rgb(44 40 38 / 10%), 0 4px 10px -2px rgb(44 40 38 / 18%) !important;
    color: ${palette.foreground};
  }

  ${managementPicker}, ${editPicker} {
    --mineral-picker-footer-space: calc(var(--mineral-picker-footer-height) + var(--mineral-picker-shell-inset));
    --mineral-picker-inner-end: calc(var(--mineral-picker-gutter) + var(--mineral-picker-footer-space));
  }

  /* Paint the inner card behind the native header and list without moving them. */
  ${picker}::before {
    content: "";
    position: absolute;
    inset: var(--mineral-picker-shell-inset) var(--mineral-picker-shell-inset) var(--mineral-picker-inner-end);
    z-index: 0;
    border: 1px solid var(--mineral-picker-edge);
    border-radius: 8px;
    background: ${palette.background};
    pointer-events: none;
  }

  ${picker} > div {
    z-index: 1;
  }

  ${picker}:has(> [${actionArea}]) {
    height: min(272px, calc(100vh - 32px)) !important;
  }

  ${pickerHeader} {
    flex-direction: column-reverse !important;
    flex: none;
    background: transparent !important;
  }

  ${pickerHeader} > div {
    padding-inline: var(--mineral-picker-row-inset) !important;
  }

  ${pickerHeader} > div:not(:has(${search})) {
    padding-block: 3px !important;
    border-bottom: 1px solid ${palette.border};
  }

  /* Keep the native button in its React tree and place it above the footer padding. */
  ${managementPicker} > div:first-child {
    position: static !important;
    z-index: auto;
  }

  ${managementPicker} > div:first-child > div:has(${search}) {
    z-index: 1;
  }

  ${managementHeader} {
    position: absolute !important;
    z-index: 2;
    inset: auto var(--mineral-picker-gutter) var(--mineral-picker-gutter) !important;
    block-size: var(--mineral-picker-footer-height);
    padding: 0 !important;
    border: 0 !important;
  }

  ${managementHeader} > :not(:has(${providerSettings})),
  ${managementHeader} ${providerSettings} > * {
    display: none !important;
  }

  ${managementHeader} div:has(${providerSettings}) {
    inline-size: 100%;
  }

  ${managementHeader} ${providerSettings} {
    display: flex !important;
    flex-direction: row !important;
    justify-content: space-between !important;
    inline-size: 100%;
    block-size: var(--mineral-picker-footer-height);
    column-gap: 8px;
    padding-inline: var(--mineral-picker-row-inset);
    border-radius: 6px;
    color: ${detailColors.secondaryText};
    font-size: 13px;
  }

  ${managementHeader} ${providerSettings}::before {
    content: "Manage models" / "";
  }

  :lang(zh) ${managementHeader} ${providerSettings}::before {
    content: "管理模型" / "";
  }

  ${managementHeader} ${providerSettings}::after {
    content: "↗" / "";
  }

  ${managementHeader} ${providerSettings}:is(:hover, :focus-visible) {
    background: ${palette.sidebarSelected} !important;
  }

  ${managementHeader}:is(${editPicker} > div:first-child > div) {
    inset-inline-start: auto !important;
    inline-size: max-content;
    white-space: nowrap;
  }

  ${picker} [${editAction}] {
    position: absolute;
    inset-block-end: 0;
    inset-inline-start: 0;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-block-size: var(--mineral-picker-footer-height);
    padding-inline: var(--mineral-picker-row-inset);
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: ${detailColors.secondaryText};
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }

  ${picker} [${editAction}]::before {
    content: "";
    flex: none;
    width: 13px;
    height: 13px;
    background: currentColor;
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9.7 3h4.6l.6 2.5 1.8 1 2.5-.7 2.3 4-1.8 1.8v2l1.8 1.8-2.3 4-2.5-.7-1.8 1-.6 2.3H9.7l-.6-2.3-1.8-1-2.5.7-2.3-4 1.8-1.8v-2L2.5 9.8l2.3-4 2.5.7 1.8-1L9.7 3Z'/%3E%3Ccircle cx='12' cy='12' r='3'/%3E%3C/svg%3E") center / contain no-repeat;
  }

  ${picker} [${editAction}]:is(:hover, :focus-visible) {
    background: ${palette.sidebarSelected};
  }

  ${picker} [${editAction}]:focus-visible {
    outline: 2px solid ${palette.ring};
    outline-offset: -2px;
  }

  ${searchRow} {
    min-height: 36px;
    margin: 0 0 3px;
    padding-block: 0 !important;
    border: 0 !important;
    border-bottom: 1px solid var(--mineral-picker-edge) !important;
    background: transparent !important;
  }

  ${searchRow}:focus-within {
    border-bottom-color: #a99a8f !important;
  }

  ${picker} ${search}::placeholder {
    color: ${detailColors.placeholder} !important;
  }

  ${picker} ${modelRows} {
    min-height: var(--mineral-picker-row-height) !important;
    padding-block: 3px !important;
    border-radius: 6px;
  }

  ${picker} ${modelRows} > div:first-child {
    padding-inline: var(--mineral-picker-row-inset) !important;
  }

  ${picker} ${profileSection},
  ${picker} :is(${profileRows}, [data-testid="model-profiles-empty"]),
  ${picker} ${profileRowActions},
  ${picker} div:has(> div > [data-testid="model-profiles-edit"]),
  ${picker} [data-testid^="model-row-"] > div:first-child > div:last-child > div:nth-child(2):empty {
    display: none !important;
  }

  ${picker} ${modelRows}:is(:hover, :focus-visible, [aria-selected="true"]) {
    background-color: ${palette.sidebarSelected} !important;
  }

  ${picker} ${modelRows} [dir] + [dir] {
    color: ${detailColors.secondaryText} !important;
  }

  /* Keep model descriptions in the accessible name and search results. */
  ${picker} [data-testid^="model-row-"] [dir] + [dir] {
    position: absolute !important;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  ${picker} > [${actionArea}] {
    position: relative;
    flex: none;
    display: flex;
    flex-direction: column;
    padding-block-start: 2px;
    padding-block-end: var(--mineral-picker-footer-space);
    border-top: 1px solid var(--mineral-picker-edge);
    background: transparent;
  }

  ${managementPicker} > div:nth-child(2) {
    margin-block-end: var(--mineral-picker-footer-space);
  }

  ${managementPicker}:has(> [${actionArea}]) > div:nth-child(2) {
    margin-block-end: 0;
  }

  ${picker} > div:nth-child(2) {
    flex: 1 1 auto !important;
    min-height: 0 !important;
  }

  ${picker} [${actionRow}] {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto 12px;
    align-items: center;
    column-gap: 8px;
    width: 100%;
    min-height: var(--mineral-picker-row-height);
    padding: 6px var(--mineral-picker-row-inset);
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 13px;
    text-align: start;
    cursor: pointer;
  }

  ${picker} [${actionRow}] > :last-child {
    color: ${detailColors.secondaryText};
  }

  ${picker} [${actionRow}]::after {
    content: "";
    justify-self: center;
    color: ${detailColors.secondaryText};
  }

  ${picker} [${actionRow}="menu"]::after {
    width: 5px;
    height: 5px;
    border-block-start: 1px solid currentColor;
    border-inline-end: 1px solid currentColor;
    transform: rotate(45deg);
  }

  ${picker} [${actionRow}]:is(:hover, :focus-visible) {
    background: ${palette.sidebarSelected};
  }

  ${picker} [${actionRow}]:focus-visible {
    outline: 2px solid ${palette.ring};
    outline-offset: -2px;
  }

  ${picker} [${actionRow}][aria-expanded="true"] {
    background: ${palette.sidebarSelected};
    box-shadow: inset 2px 0 ${detailColors.clay};
  }

  [${effortMenu}] {
    position: fixed !important;
    inset: var(--mineral-effort-top) auto auto var(--mineral-effort-left) !important;
    transform: none !important;
    width: 206px !important;
    min-width: 0 !important;
    max-width: calc(100vw - 24px) !important;
    max-height: calc(100vh - 24px) !important;
    border: 1px solid ${palette.border} !important;
    border-radius: 10px !important;
    background-color: ${palette.background} !important;
    box-shadow: 0 5px 16px rgb(44 40 38 / 13%) !important;
  }

  [${effortMenu}] [role="button"] {
    min-height: 32px;
    border-radius: 5px;
  }
`;

function isMineralTheme(element: HTMLElement): boolean {
  return getComputedStyle(element).getPropertyValue("--colors-surface-sidebar").trim() ===
    palette.sidebar;
}

function getUsableControl(root: HTMLElement | null, selector: string): HTMLElement | null {
  const control = root?.querySelector<HTMLElement>(selector);
  return control?.getClientRects().length && !control.matches(':disabled, [aria-disabled="true"]')
    ? control
    : null;
}

function createAction(
  label: string,
  value: string,
  activate: () => void,
): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute(actionRow, "menu");
  const title = document.createElement("span");
  title.textContent = label;
  const detail = document.createElement("span");
  detail.textContent = value;
  button.append(title, detail);
  button.addEventListener("click", activate);
  return button;
}

function syncProfileEdit(dialog: HTMLElement, panel: HTMLElement): void {
  const edit = panel.querySelector(`[${editAction}]`);
  if (!dialog.querySelector(nativeEditProfiles)) {
    edit?.remove();
    return;
  }
  if (edit) return;

  const button = document.createElement("button");
  const zh = document.documentElement.lang.startsWith("zh");
  button.type = "button";
  button.setAttribute(editAction, "");
  button.textContent = zh ? "编辑" : "Edit";
  button.setAttribute("aria-label", zh ? "编辑 Agent 配置" : "Edit agent profiles");
  button.addEventListener("click", () => {
    dialog.querySelector<HTMLElement>(nativeEditProfiles)?.click();
  });
  panel.append(button);
}

export function installModelPickerActions(): () => void {
  let sourceComposer: HTMLElement | null = null;
  let actionPanel: HTMLDivElement | null = null;
  let openedPicker: HTMLElement | null = null;
  let scheduled = 0;
  let effortButton: HTMLButtonElement | null = null;
  let effortPopover: HTMLElement | null = null;
  let knownPopovers: Set<HTMLElement> | null = null;
  let effortOpenTimer = 0;

  const rememberComposer = ({ target }: Event) => {
    const nextComposer = target instanceof Element ? target.closest<HTMLElement>(composer) : null;
    if (nextComposer) sourceComposer = nextComposer;
  };
  const positionEffort = () => {
    if (!effortPopover || !effortButton || !openedPicker) return;
    const pickerBounds = openedPicker.getBoundingClientRect();
    const rowBounds = effortButton.getBoundingClientRect();
    const { width, height } = effortPopover.getBoundingClientRect();
    const gap = 8;
    const edge = 12;
    const leftSpace = pickerBounds.left - gap - edge;
    const rightSpace = window.innerWidth - pickerBounds.right - gap - edge;
    const preferredLeft = rightSpace >= width || rightSpace >= leftSpace
      ? pickerBounds.right + gap
      : pickerBounds.left - width - gap;
    const left = Math.max(edge, Math.min(preferredLeft, window.innerWidth - width - edge));
    const top = Math.max(edge, Math.min(rowBounds.bottom - height, window.innerHeight - height - edge));
    effortPopover.style.setProperty("--mineral-effort-left", `${left}px`);
    effortPopover.style.setProperty("--mineral-effort-top", `${top}px`);
  };
  const effortResize = new ResizeObserver(positionEffort);
  const resetEffort = () => {
    effortResize.disconnect();
    window.clearTimeout(effortOpenTimer);
    effortPopover?.removeAttribute(effortMenu);
    effortPopover?.style.removeProperty("--mineral-effort-left");
    effortPopover?.style.removeProperty("--mineral-effort-top");
    effortPopover = null;
    knownPopovers = null;
    effortButton?.setAttribute("aria-expanded", "false");
  };
  const refreshEffort = () => {
    if (effortPopover && !effortPopover.isConnected) resetEffort();
    if (!effortPopover && effortButton) {
      const value = getUsableControl(sourceComposer, effortTrigger)?.textContent?.trim() || "";
      const detail = effortButton?.lastElementChild;
      if (detail && detail.textContent !== value) detail.textContent = value;
    }
    if (!knownPopovers || effortPopover || !effortButton) return;
    const next = Array.from(document.querySelectorAll<HTMLElement>(nativePopover))
      .find((popover) => !knownPopovers?.has(popover) && !popover.matches(picker));
    if (!next) return;
    window.clearTimeout(effortOpenTimer);
    knownPopovers = null;
    effortPopover = next;
    effortPopover.setAttribute(effortMenu, "");
    effortButton.setAttribute("aria-expanded", "true");
    positionEffort();
    effortResize.observe(effortButton);
    effortResize.observe(effortPopover);
    if (openedPicker) effortResize.observe(openedPicker);
  };
  const refresh = () => {
    scheduled = 0;
    const dialog = document.querySelector<HTMLElement>(picker);
    if (dialog === openedPicker && actionPanel?.isConnected) {
      if (dialog) syncProfileEdit(dialog, actionPanel);
      refreshEffort();
      return;
    }
    resetEffort();
    effortButton = null;
    actionPanel?.remove();
    actionPanel = null;
    openedPicker = dialog;
    if (!dialog || !isMineralTheme(dialog)) return;

    // A retained pane can contain another composer. Bind controls only to the
    // composer the user interacted with, or to the sole visible model trigger.
    if (!getUsableControl(sourceComposer, modelTrigger)) {
      const triggers = Array.from(document.querySelectorAll<HTMLElement>(`${composer} ${modelTrigger}`))
        .filter((trigger) => trigger.getClientRects().length);
      sourceComposer = triggers.length === 1 ? triggers[0].closest<HTMLElement>(composer) : null;
    }

    const zh = document.documentElement.lang.startsWith("zh");
    const setEffort = getUsableControl(sourceComposer, effortTrigger);
    const panel = document.createElement("div");
    panel.setAttribute(actionArea, "");
    if (setEffort) {
      const value = setEffort.textContent?.trim() || "";
      effortButton = createAction(zh ? "推理强度" : "Effort", value, () => {
        const control = getUsableControl(sourceComposer, effortTrigger);
        if (!control) return;
        knownPopovers = new Set(Array.from(document.querySelectorAll<HTMLElement>(nativePopover)));
        window.clearTimeout(effortOpenTimer);
        effortOpenTimer = window.setTimeout(() => { knownPopovers = null; }, 300);
        control.click();
      });
      effortButton.setAttribute("aria-haspopup", "dialog");
      effortButton.setAttribute("aria-expanded", "false");
      panel.append(effortButton);
    }
    syncProfileEdit(dialog, panel);
    if (!panel.childElementCount) return;
    actionPanel = panel;
    dialog.append(panel);
  };

  const scheduleRefresh = () => {
    if (!scheduled) scheduled = requestAnimationFrame(refresh);
  };
  const observer = new MutationObserver(scheduleRefresh);
  observer.observe(document.body, { childList: true, characterData: true, subtree: true });
  document.addEventListener("pointerdown", rememberComposer, true);
  document.addEventListener("focusin", rememberComposer, true);
  window.addEventListener("resize", positionEffort);
  refresh();

  return () => {
    observer.disconnect();
    cancelAnimationFrame(scheduled);
    window.removeEventListener("resize", positionEffort);
    document.removeEventListener("pointerdown", rememberComposer, true);
    document.removeEventListener("focusin", rememberComposer, true);
    resetEffort();
    actionPanel?.remove();
  };
}
