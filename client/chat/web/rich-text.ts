// Rich text styles for callouts, task lists and code blocks.
import { Platform } from "react-native";
import { t } from "../i18n";
import { within, type DomElement, type WebDocument } from "./dom";
import { icon } from "./icons";
import { redrawDiagram } from "./mermaid";
import { ADMONITION, DIAGRAM_RESET, LANG, md, DOC, MERMAID_SOURCE, TASK_BOX } from "./selectors";

declare const document: WebDocument;

const CALLOUT_KIND: Record<string, [string, string]> = { note: ["note", "Note"], important: ["important", "Important"], tip: ["tip", "Tip"], warning: ["warning", "Warning"], caution: ["caution", "Caution"] };

/**
 * Marks callout kinds and decorates diagram controls.
 * Runs on added nodes and again once streaming settles.
 */
export function markBlocks(roots: DomElement[]) {
  const find = (selector: string) => roots.flatMap((root) => (root === document.documentElement ? Array.from(root.querySelectorAll(selector)) : [root.closest(selector) ?? null, ...within([root], selector)].filter((el): el is DomElement => !!el)));
  // Paseo draws callouts itself (an icon and the kind's name over the text); its kind is only in that name.
  for (const box of find(`${ADMONITION}:not([data-cp-callout])`)) {
    const head = box.firstElementChild;
    const kind = CALLOUT_KIND[head?.textContent?.trim().toLowerCase() ?? ""];
    if (!head || !kind) continue;
    box.setAttribute("data-cp-callout", kind[0]);
    head.setAttribute("data-cp-callout-head", "");
  }
  for (const pre of find(MERMAID_SOURCE)) {
    const box = pre.parentElement;
    if (!box || box.querySelector(":scope > [data-cp-redraw]")) continue;
    const button = document.createElement("button");
    button.setAttribute("type", "button");
    button.setAttribute("data-cp-redraw", "");
    button.setAttribute("aria-label", t("web.redrawDiagram"));
    button.setAttribute("title", t("web.redrawDiagram"));
    button.addEventListener("click", () => redrawDiagram(box, button));
    box.setAttribute("data-cp-diagram-source", "");
    box.appendChild(button);
  }
  for (const reset of within(roots, DIAGRAM_RESET)) {
    const label = reset.getAttribute("aria-label");
    if (label && !reset.hasAttribute("title")) reset.setAttribute("title", label);
  }
}

/** Sets the plugin's UI language on <html>, for the few strings the injected CSS has to word itself ("Copy", "Queued"). */
export function setLanguage(language: string) {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  if (language) document.documentElement.setAttribute("data-cp-lang", language);
  else document.documentElement.removeAttribute("data-cp-lang");
}

const INFO_MASK = icon("Info", '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>');
const ALERT_MASK = icon("TriangleAlert", '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>');
const TIP_MASK = icon("Lightbulb", '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>');
const CHECK_MASK = icon("Check", '<path d="M20 6 9 17l-5-5"/>');
const IMPORTANT_MASK = icon("MessageSquareWarning", '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/><path d="M12 15h.01"/><path d="M12 7v4"/>');
const CAUTION_MASK = icon("OctagonAlert", '<path d="M12 16h.01"/><path d="M12 8v4"/><path d="M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z"/>');

export const RICH_TEXT_CSS = `
${DOC} ${md("pre")} { border-width: 0 !important; }
${DOC} button[aria-label="Copy code"] { opacity: 0.35; transition: opacity 120ms; }
${DOC} ${md("pre")}:hover button[aria-label="Copy code"] { opacity: 1; }
${DOC} ${md("pre")}${LANG}::before { content: attr(data-paseo-markdown-language); position: absolute; top: 11px; right: 38px; font-family: var(--cp-mono); font-size: 11px; line-height: 16px; color: var(--cp-muted); opacity: 0.6; transition: opacity 120ms; }
${DOC} ${md("pre")}${LANG}:hover::before { opacity: 1; }
${DOC} [data-cp-diagram-source] > ${MERMAID_SOURCE}::before { left: 14px; right: auto; }

/* Callouts and task boxes are Paseo's own; markBlocks tags a callout's kind. */





${TASK_BOX} { appearance: none !important; position: relative !important; flex: none; box-sizing: border-box !important; border: 1.5px solid var(--cp-muted) !important; border-radius: 3px !important; margin: 0 10px 0 0 !important; vertical-align: -2px !important; }
${TASK_BOX}:checked { background: var(--cp-accent) !important; border-color: var(--cp-accent) !important; }
${TASK_BOX}:checked::after { content: ""; position: absolute; inset: 1px; background: var(--cp-accent-fg); -webkit-mask: ${CHECK_MASK} center / contain no-repeat; mask: ${CHECK_MASK} center / contain no-repeat; }

${ADMONITION} { --cp-tone: var(--cp-accent); --cp-icon: ${INFO_MASK}; position: relative !important; border-inline-start-width: 0 !important; border-radius: 8px !important; padding: 10px 14px 10px 36px !important; background: color-mix(in srgb, var(--cp-tone) 12%, transparent) !important; }
${ADMONITION}[data-cp-callout="important"] { --cp-tone: var(--colors-status-merged); --cp-icon: ${IMPORTANT_MASK}; }
${ADMONITION}[data-cp-callout="tip"] { --cp-tone: var(--cp-ok); --cp-icon: ${TIP_MASK}; }
${ADMONITION}[data-cp-callout="warning"] { --cp-tone: var(--cp-warn); --cp-icon: ${ALERT_MASK}; }
${ADMONITION}[data-cp-callout="caution"] { --cp-tone: var(--colors-status-danger); --cp-icon: ${CAUTION_MASK}; }
${ADMONITION} p { color: var(--cp-fg) !important; }
${ADMONITION} [data-cp-callout-head] { margin-bottom: 2px !important; font-size: 13px !important; font-weight: 600 !important; line-height: 1.6 !important; color: var(--cp-tone) !important; }
/* Paseo's markdown library draws Octicons; the svg box stays as the slot and shows the plugin's Lucide icon instead. */
${ADMONITION} [data-cp-callout-head] svg { position: absolute; left: 13px; top: 13px; width: 14px; height: 14px; background: var(--cp-tone); -webkit-mask: var(--cp-icon) center / contain no-repeat; mask: var(--cp-icon) center / contain no-repeat; }
${ADMONITION} [data-cp-callout-head] svg > * { display: none; }

`;
