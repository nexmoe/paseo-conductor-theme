import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const reactNativeStub = `export const Platform = { OS: "web" };`;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "react-native") return { url: "stub:react-native", shortCircuit: true };
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
      const base = fileURLToPath(new URL(specifier, context.parentURL));
      for (const ext of [".ts", ".tsx"]) {
        if (existsSync(base + ext)) return { url: pathToFileURL(base + ext).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === "stub:react-native") return { format: "module", source: reactNativeStub, shortCircuit: true };
    return nextLoad(url, context);
  },
});

const { nativeActionSlots } = await import("../client/turn-footer-web.ts");

function makeElement(tag, attrs = {}, children = []) {
  const el = {
    tagName: tag.toUpperCase(),
    attrs: { ...attrs },
    children,
    parentElement: null,
    matches(selector) {
      return selector.split(",").map((s) => s.trim()).some((part) => {
        if (part === "button") return this.tagName === "BUTTON";
        if (part === "[role=button]") return this.attrs.role === "button";
        const attrMatch = /^\[([a-z0-9-]+)(?:="([^"]*)")?\]$/i.exec(part);
        if (!attrMatch) return false;
        const [, name, value] = attrMatch;
        return value === undefined ? name in this.attrs : this.attrs[name] === value;
      });
    },
    contains(target) {
      let cur = target;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentElement;
      }
      return false;
    },
    querySelector(selector) {
      for (const child of this.children) {
        if (child.matches(selector)) return child;
        const found = child.querySelector(selector);
        if (found) return found;
      }
      return null;
    },
  };
  for (const child of children) child.parentElement = el;
  return el;
}

test("nativeActionSlots ignores injected file chips and file popover buttons", () => {
  const filesGroup = makeElement("div", { "data-mineral-turn-file-chips": "" }, [makeElement("button")]);
  const filesPanel = makeElement("div", { "data-mineral-turn-file-list": "" }, [
    makeElement("ul", {}, [makeElement("li", {}, [makeElement("button")])]),
  ]);
  const ownTiming = makeElement("span", { "data-mineral-turn-timing": "" });
  const hostTiming = makeElement("div", { "data-mineral-host-timing": "" });
  const copySlot = makeElement("div", {}, [makeElement("button")]);
  const forkButton = makeElement("button", { "data-testid": "assistant-fork-menu-trigger" });
  const forkSlot = makeElement("div", {}, [forkButton]);
  const metricsButton = makeElement("button", { "data-testid": "turn-metrics-trigger" });
  const metricsSlot = makeElement("div", {}, [metricsButton]);
  const hostActions = makeElement("div", {}, [copySlot, forkSlot, metricsSlot]);
  const container = makeElement("div", {}, [filesGroup, filesPanel, ownTiming, hostTiming, hostActions]);
  const footer = makeElement("div", { "data-testid": "turn-footer" }, [container]);

  const slots = nativeActionSlots(container, footer, hostTiming, forkButton);
  assert.deepEqual(slots, [
    [hostActions, "data-mineral-native-turn-actions"],
    [forkSlot, "data-mineral-native-turn-more"],
    [metricsSlot, "data-mineral-native-turn-metrics"],
    [copySlot, "data-mineral-native-turn-copy"],
  ]);
});
