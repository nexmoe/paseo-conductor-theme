import type { DomElement } from "./dom";

const mask = (paths: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`)}")`;

export const ICON_VARS: string[] = [];
export const icon = (name: string, paths: string) => {
  ICON_VARS.push(`:root { --cp-i-${name}: ${mask(paths)}; }`);
  return `var(--cp-i-${name})`;
};

export function rowIconMask(svg: DomElement) {
  const markup = svg.outerHTML.replace(/^<svg(?![^>]*\sxmlns=)/, '<svg xmlns="http://www.w3.org/2000/svg"');
  return `url("data:image/svg+xml,${encodeURIComponent(markup)}")`;
}
