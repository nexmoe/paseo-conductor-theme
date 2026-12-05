import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import React from "react";

let mockWindowWidth = 900;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "react-native") {
      return { url: "data:text/javascript,export default {}", shortCircuit: true };
    }
    if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === "data:text/javascript,export default {}") {
      return {
        format: "module",
        shortCircuit: true,
        source: `
          export const Platform = { OS: "android" };
          export const View = "RNView";
          export const Dimensions = {
            get: () => ({ width: globalThis.__mockWindowWidth ?? 900, height: 800, scale: 2, fontScale: 1 }),
          };
        `,
      };
    }
    return nextLoad(url, context);
  },
});

const { getActiveNativeTheme, patchJsxRuntime, syncNativeTheme } = await import("../client/native.ts");
const { darkPalette, mineralPalette } = await import("../client/palette.ts");

const LIGHT_THEME = {
  colors: {
    surface0: mineralPalette.background,
    surface1: mineralPalette.raised,
    surface2: mineralPalette.control,
    border: mineralPalette.border,
    foreground: mineralPalette.foreground,
    foregroundMuted: mineralPalette.mutedForeground,
    accent: mineralPalette.accent,
    accentForeground: mineralPalette.background,
    statusSuccess: "#16a249",
    statusWarning: "#aa7c00",
    statusDanger: "#a54143",
  },
};

const DARK_THEME = {
  colors: {
    surface0: darkPalette.background,
    surface1: darkPalette.raised,
    surface2: darkPalette.control,
    border: darkPalette.border,
    foreground: darkPalette.foreground,
    foregroundMuted: darkPalette.mutedForeground,
    accent: darkPalette.accent,
    accentForeground: darkPalette.background,
    statusSuccess: "#74d89a",
    statusWarning: "#e2b85d",
    statusDanger: "#f48d8d",
  },
};

const PASEO_DEFAULT_LIGHT = {
  colors: {
    surface0: "#ffffff",
    surface1: "#fafafa",
    surface2: "#f4f4f5",
    border: "#e4e4e7",
    foreground: "#1a1a1e",
    foregroundMuted: "#71717a",
    accent: "#20744a",
    accentForeground: "#ffffff",
    statusSuccess: "#20744a",
    statusWarning: "#d4a44a",
    statusDanger: "#b04138",
  },
};

function flatten(style) {
  if (!style) return {};
  if (Array.isArray(style)) return Object.assign({}, ...style.map(flatten));
  return typeof style === "object" ? { ...style } : {};
}

function makeRuntime() {
  const create = (type, props, key) => React.createElement(type, key !== undefined ? { ...props, key } : props);
  return { jsx: create, jsxs: create };
}

test("native adapter styles workspace and explorer tabs, and restores runtime on cleanup", () => {
  const runtime = makeRuntime();
  const origJsx = runtime.jsx;
  const origJsxs = runtime.jsxs;
  const cleanup = patchJsxRuntime(runtime);

  try {
    syncNativeTheme(LIGHT_THEME);
    assert.equal(getActiveNativeTheme(), "light");

    const TabContent = () => null;
    const unistylesTabBase = { height: 30, borderRadius: 8, uni__dependencies: [0] };
    const unistylesTabFill = { backgroundColor: "#f5f4f4", uni__dependencies: [0] };
    const activeTab = runtime.jsx("ContextMenuTrigger", {
      testID: "workspace-tab-agent_1",
      "aria-selected": true,
      style: () => [unistylesTabBase, unistylesTabFill, { minWidth: 160, width: 160, maxWidth: 160 }],
      children: React.createElement(TabContent, { backdrop: "surface2", tabLabelStyle: { color: "#2c2826", uni__dependencies: [0] } }),
    });

    const rawResolved = activeTab.props.style({ pressed: false, hovered: false });
    assert.equal(Array.isArray(rawResolved) && rawResolved.some((s) => s && "uni__dependencies" in s), false);
    const resolvedStyle = flatten(rawResolved);
    assert.equal(resolvedStyle.backgroundColor, "transparent");
    assert.equal(resolvedStyle.width, 160);
    assert.equal(resolvedStyle.height, 39);
    assert.equal(resolvedStyle.minHeight, 39);
    assert.equal(Array.isArray(activeTab.props.children), true);
    assert.equal(activeTab.props.children.length, 2);
    assert.equal(activeTab.props.children[0].props.backdrop, "surface0");
    assert.equal(activeTab.props.children[1].props.style.backgroundColor, "#cca694");
    assert.equal(activeTab.props.children[1].props.style.height, 2);

    // Forwarded inner PressHighlight must not duplicate the indicator.
    const forwardedInner = runtime.jsx("PressHighlight", {
      testID: "workspace-tab-agent_1",
      "aria-selected": true,
      style: activeTab.props.style,
      children: activeTab.props.children,
    });
    assert.equal(forwardedInner.props.children.length, 2);

    const explorerTab = runtime.jsx("ContextMenuTrigger", {
      testID: "workspace-tab-files",
      "aria-selected": true,
      style: () => [{ backgroundColor: "#f5f4f4" }],
      children: React.createElement(TabContent, { backdrop: "surfaceSidebar", tabLabelStyle: {} }),
    });
    const explorerStyle = flatten(explorerTab.props.style({}));
    assert.equal(explorerStyle.backgroundColor, "#ecebeb");
    assert.equal(explorerStyle.borderRadius, 7);
    assert.equal(Array.isArray(explorerTab.props.children), false);

    // Tab row zeroes vertical padding on workspace tabs scroll so clay indicator sits flush.
    const tabsRow = runtime.jsxs("View", {
      testID: "workspace-tabs-row",
      style: [{ borderBottomColor: "#eae8e6", backgroundColor: "#ffffff" }, false],
      children: [
        React.createElement("View"),
        React.createElement("View"),
        React.createElement(
          "View",
          null,
          React.createElement("ScrollView", { testID: "workspace-tabs-scroll", contentContainerStyle: { paddingVertical: 4 } }),
          React.createElement("View"),
        ),
      ],
    });
    assert.equal(flatten(tabsRow.props.style).minHeight, 40);
    const scrollEl = tabsRow.props.children[2].props.children[0];
    assert.equal(flatten(scrollEl.props.contentContainerStyle).paddingVertical, 0);
  } finally {
    cleanup();
    syncNativeTheme(PASEO_DEFAULT_LIGHT);
  }

  assert.equal(runtime.jsx, origJsx);
  assert.equal(runtime.jsxs, origJsxs);
});

test("native adapter styles composer card, hides diff pill, removes chip carets, and styles send button", () => {
  const runtime = makeRuntime();
  const cleanup = patchJsxRuntime(runtime);

  try {
    syncNativeTheme(DARK_THEME);
    assert.equal(getActiveNativeTheme(), "dark");

    const diffPill = runtime.jsx("Pressable", { testID: "composer-diff-stat-pill", style: { height: 24 } });
    assert.equal(flatten(diffPill.props.style).display, "none");

    const composer = runtime.jsx("ComposerInputPresentation", {
      fullscreen: false,
      surface: React.createElement("View"),
      toolbar: React.createElement("View"),
      inputWrapperStyle: [{ borderRadius: 24 }, false, false, { borderColor: "#3b3430" }],
    });
    const cardStyle = flatten(composer.props.inputWrapperStyle);
    assert.equal(cardStyle.borderRadius, 14);
    assert.equal(cardStyle.backgroundColor, darkPalette.raised);
    assert.equal(cardStyle.borderColor, "#866858");

    const modeChip = runtime.jsx("Control", { testID: "mode-control", showCaret: true, style: {} });
    assert.equal(modeChip.props.showCaret, false);
    assert.equal(flatten(modeChip.props.style).height, 24);

    const modelChip = runtime.jsx("ComboboxTrigger", { testID: "combined-model-selector", chevron: undefined, style: {} });
    assert.equal(modelChip.props.chevron, null);

    const sendWrapper = runtime.jsx("SendButton", {
      isSendButtonDisabled: false,
      sendButtonCombinedStyle: ({ pressed }) => [{ backgroundColor: "#000", opacity: pressed ? 0.8 : 1 }],
    });
    assert.equal(flatten(sendWrapper.props.sendButtonCombinedStyle({ pressed: false })).backgroundColor, darkPalette.foreground);
    assert.equal(flatten(sendWrapper.props.sendButtonCombinedStyle({ pressed: true })).backgroundColor, "#e6c5b6");
  } finally {
    cleanup();
    syncNativeTheme(PASEO_DEFAULT_LIGHT);
  }
});

test("native adapter styles header, split Commit button, sidebar status groups, and disables on non-Conductor themes", () => {
  const runtime = makeRuntime();
  const cleanup = patchJsxRuntime(runtime);
  globalThis.__mockWindowWidth = 900;

  try {
    // Frame 0 sniffing from Paseo default theme keeps overrides off.
    syncNativeTheme(PASEO_DEFAULT_LIGHT);
    const untouchedHeader = runtime.jsx("ComposerDockBackground", {
      testID: "composer-dock-header",
      style: { backgroundColor: "#ffffff" },
      children: React.createElement("View", { style: { borderBottomColor: "#e4e4e7" } }),
    });
    assert.equal(flatten(untouchedHeader.props.style).backgroundColor, "#ffffff");

    // Frame 0 sniffing from Conductor Light sidebar drawer enables overrides before ToastLender mounts.
    runtime.jsx("MobilePanelOverlay", { panel: "agent-list", panelStyle: { backgroundColor: "#fdfcfc" } });
    assert.equal(getActiveNativeTheme(), "light");

    const header = runtime.jsx("ComposerDockBackground", {
      testID: "composer-dock-header",
      style: { backgroundColor: "#ffffff", uni__dependencies: [0] },
      children: React.createElement(
        "View",
        { style: {} },
        React.createElement("WindowChromeSafeArea", {
          placement: "inline",
          style: [{ height: 48, borderBottomColor: "#eae8e6", uni__dependencies: [0] }, false],
        }),
      ),
    });
    assert.equal("uni__dependencies" in header.props.style, false);
    assert.equal(flatten(header.props.style).backgroundColor, "#fdfcfc");
    const safeAreaStyle = flatten(header.props.children.props.children.props.style);
    assert.equal(safeAreaStyle.height, 40);
    assert.equal(safeAreaStyle.backgroundColor, "#fdfcfc");
    assert.equal(safeAreaStyle.borderBottomColor, "#eae8e6");

    const splitBtn = runtime.jsxs("View", {
      style: { height: 32, borderRadius: 8, uni__dependencies: [0] },
      children: [
        React.createElement("Pressable", { testID: "changes-primary-cta" }),
        React.createElement("DropdownMenu"),
      ],
    });
    assert.equal("uni__dependencies" in splitBtn.props.style, false);
    assert.equal(flatten(splitBtn.props.style).height, 26);
    assert.equal(flatten(splitBtn.props.style).borderRadius, 5);

    const statusGroup = runtime.jsx("PressHighlight", {
      testID: "sidebar-status-group-running",
      style: {},
      children: React.createElement(
        "View",
        null,
        React.createElement("View"),
        React.createElement("View", null, React.createElement("Text", { style: {} }, "Running")),
      ),
    });
    assert.equal(flatten(statusGroup.props.style).minHeight, 32);
    assert.equal(flatten(statusGroup.props.children.props.children[1].props.children.props.style).color, "#595656");

    const ring = runtime.jsxs("View", {
      testID: "status-ring",
      children: [
        React.createElement("View", { style: {} }),
        React.createElement("View", null, React.createElement("View", { style: {} })),
        React.createElement("View", { style: {} }),
      ],
    });
    assert.equal(flatten(ring.props.children[0].props.style).borderColor, "#aa7c00");
    assert.equal(flatten(ring.props.children[1].props.children.props.style).borderTopColor, "#aa7c00");
    assert.equal(flatten(ring.props.children[2].props.style).backgroundColor, "#aa7c00");

    // Narrow compact header (< 600dp) replaces S.root Unistyles proxy while keeping safe-area insets.
    globalThis.__mockWindowWidth = 390;
    const compactHeader = runtime.jsx("View", {
      style: [{ paddingHorizontal: 12, uni__dependencies: [0] }, { paddingTop: 24, marginLeft: 0, marginRight: 0 }],
      children: React.createElement(
        "View",
        null,
        React.createElement("View"),
        React.createElement("View", null, React.createElement("Title", { titleTestID: "workspace-header-title" })),
        React.createElement("View"),
      ),
    });
    assert.equal(compactHeader.props.style.some((s) => s && "uni__dependencies" in s), false);
    assert.equal(flatten(compactHeader.props.style).backgroundColor, "#fdfcfc");
    assert.equal(flatten(compactHeader.props.style).borderBottomWidth, 1);
    assert.equal(flatten(compactHeader.props.style).paddingTop, 24);
  } finally {
    globalThis.__mockWindowWidth = 900;
    cleanup();
    syncNativeTheme(PASEO_DEFAULT_LIGHT);
  }
});

test("patchJsxRuntime unwraps Metro interopRequireWildcard namespace, sniffs icon color props, and keeps style arrays flat", () => {
  const realRuntime = makeRuntime();
  const origJsx = realRuntime.jsx;
  const origJsxs = realRuntime.jsxs;

  // Simulate Paseo's runPluginClientBundle `var u = interopRequireWildcard(require("react/jsx-runtime"))`:
  // getter-only non-writable `jsx`/`jsxs` on the wrapper, mutable original exports on `.default`.
  const namespaceWrapper = {};
  for (const key of ["jsx", "jsxs"]) {
    Object.defineProperty(namespaceWrapper, key, {
      enumerable: true,
      get() {
        return realRuntime[key];
      },
    });
  }
  namespaceWrapper.default = realRuntime;

  const cleanup = patchJsxRuntime(namespaceWrapper);
  try {
    syncNativeTheme(PASEO_DEFAULT_LIGHT);
    assert.equal(getActiveNativeTheme(), null);

    // Sniffing a unique Conductor light icon color activates light mode even when StyleSheet objects are opaque proxies.
    realRuntime.jsx("ChevronDown", { size: 16, color: mineralPalette.foregroundExtraMuted });
    assert.equal(getActiveNativeTheme(), "light");

    // Host components calling the underlying realRuntime directly receive patched props without Unistyles proxies.
    const diffPill = realRuntime.jsx("Pressable", {
      testID: "composer-diff-stat-pill",
      style: { height: 24, uni__dependencies: [0] },
    });
    assert.deepEqual(diffPill.props.style, { display: "none" });

    // Components using mergeStyle flatten nested style arrays.
    const navRow = realRuntime.jsx("PressHighlight", {
      testID: "sidebar-global-new-workspace",
      accessibilityRole: "button",
      style: [[{ paddingHorizontal: 8 }, false], { gap: 6 }],
    });
    assert.equal(Array.isArray(navRow.props.style), true);
    assert.equal(navRow.props.style.some(Array.isArray), false);
    assert.equal(flatten(navRow.props.style).minHeight, 34);

    // Composer inputWrapperStyle strips Unistyles proxies, preserves trailing opacity, and keeps activeMode.
    const composer = realRuntime.jsx("ComposerInputPresentation", {
      fullscreen: false,
      surface: React.createElement("View"),
      toolbar: React.createElement("View"),
      inputWrapperStyle: [
        { borderColor: "#ececf1", borderRadius: 24, uni__dependencies: [0] },
        false,
        false,
        false,
        undefined,
        { opacity: 0.9 },
      ],
    });
    assert.equal(getActiveNativeTheme(), "light");
    assert.equal(Array.isArray(composer.props.inputWrapperStyle) && composer.props.inputWrapperStyle.some((s) => s && "uni__dependencies" in s), false);
    assert.equal(flatten(composer.props.inputWrapperStyle).borderRadius, 14);
    assert.equal(flatten(composer.props.inputWrapperStyle).opacity, 0.9);
  } finally {
    cleanup();
    syncNativeTheme(PASEO_DEFAULT_LIGHT);
  }

  assert.equal(realRuntime.jsx, origJsx);
  assert.equal(realRuntime.jsxs, origJsxs);
});
