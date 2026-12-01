import { within, type DomElement, type WebDocument } from "./dom";

declare const document: WebDocument;
declare function setTimeout(cb: () => void, ms: number): number;

/**
 * Paseo drops the chat outline preview as the pointer leaves a tick and mounts the next one 150ms after it rests on another. Meanwhile
 * a copy of the old preview glides to the tick under the pointer; the new preview takes over from it with its text fading in. If the
 * pointer leaves the rail instead, the copy fades out.
 */
const OUTLINE_PREVIEW = '[data-testid="chat-outline-preview"]';
const OUTLINE_TICK = '[data-testid^="chat-outline-tick-"]';
let overTick: DomElement | undefined;
let ghost: { el: DomElement; tick: DomElement; dy: number; timer?: ReturnType<typeof setTimeout> } | undefined;

export const notePointer = (event: { target: unknown }) => {
  const target = event.target as DomElement | null;
  overTick = target?.closest?.(OUTLINE_TICK) ?? undefined;
  if (ghost) overTick ? moveGhost(overTick) : waitGhost();
};

export function dropGhost(fade: boolean) {
  if (!ghost) return;
  const { el, timer } = ghost;
  clearTimeout(timer);
  ghost = undefined;
  if (!fade) return el.remove();
  el.setAttribute("data-cp-ghost", "out");
  setTimeout(() => el.remove(), 100);
}

/** Waits for Paseo's next preview while the pointer is on a tick (back on its own one too); otherwise it has left the rail. */
const waitGhost = () => {
  if (!ghost) return;
  clearTimeout(ghost.timer);
  ghost.timer = setTimeout(() => dropGhost(true), overTick ? 400 : 60);
};

function moveGhost(tick: DomElement) {
  if (!ghost) return;
  ghost.dy = tick.getBoundingClientRect().top - ghost.tick.getBoundingClientRect().top;
  ghost.el.style.setProperty("transform", `translateY(${ghost.dy}px)`);
  // Its text dims while it stands over another tick, until that tick's preview arrives.
  if (ghost.dy) ghost.el.setAttribute("data-cp-moved", "");
  else ghost.el.removeAttribute("data-cp-moved");
  waitGhost();
}

export function ghostOutlinePreview(removed: Array<{ el: DomElement; from: DomElement }>) {
  const old = removed.find(({ el }) => el.matches(`${OUTLINE_PREVIEW}:not([data-cp-ghost])`));
  // The preview sits beside its tick, in a wrapper of the two.
  const tick = old?.from.isConnected ? old.from.querySelector(OUTLINE_TICK) : null;
  if (!old || !tick || document.querySelector(`${OUTLINE_PREVIEW}:not([data-cp-ghost])`)) return;
  dropGhost(false);
  const el = old.el.cloneNode(true);
  el.setAttribute("data-cp-ghost", "");
  el.removeAttribute("data-cp-swap");
  old.from.appendChild(el);
  // Style it in place first, so moving it to another tick transitions.
  el.getBoundingClientRect();
  ghost = { el, tick, dy: 0 };
  if (overTick) moveGhost(overTick);
  else waitGhost();
}

export function swapOutlinePreview(roots: DomElement[]) {
  if (!ghost) return;
  for (const el of within(roots, `${OUTLINE_PREVIEW}:not([data-cp-ghost])`)) {
    // Measured at rest: swapping first takes it out of the popover rise-in.
    // Another prompt's text fades in trailing the glide; the same prompt (back on its tick) just stays.
    el.setAttribute("data-cp-swap", el.textContent === ghost.el.textContent ? "same" : "new");
    el.style.setProperty("--cp-shift", ghost.dy > 0 ? "-4px" : ghost.dy < 0 ? "4px" : "0px");
    el.style.setProperty("--cp-from", "0px");
    el.style.setProperty("--cp-from", `${ghost.el.getBoundingClientRect().top - el.getBoundingClientRect().top}px`);
    dropGhost(false);
  }
}
