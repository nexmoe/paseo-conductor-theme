import type { PluginTheme } from "@getpaseo/plugin";
import { cloneElement, isValidElement, type ReactElement } from "react";
import { Dimensions, Platform, View } from "react-native";
import { darkPalette, mineralPalette } from "./palette";
import { conductorPalettes, type ConductorPalette } from "./workspace-colors";

declare function require(id: string): unknown;

type ThemeMode = "light" | "dark";
type AnyProps = Record<string, unknown>;
type AnyElement = ReactElement<AnyProps>;
type StyleObj = Record<string, unknown>;
type JsxFn = (type: unknown, props: AnyProps | null, key?: unknown) => unknown;

export interface JsxRuntimeLike {
  jsx: JsxFn;
  jsxs: JsxFn;
}

const LIGHT_ACCENT = mineralPalette.accent.toLowerCase();
const LIGHT_BORDER = mineralPalette.border.toLowerCase();
const LIGHT_SIDEBAR = mineralPalette.sidebar.toLowerCase();
const LIGHT_RAISED = mineralPalette.raised.toLowerCase();
const DARK_ACCENT = darkPalette.accent.toLowerCase();
const DARK_BG = darkPalette.background.toLowerCase();
const DARK_BORDER = darkPalette.border.toLowerCase();
const DARK_SIDEBAR = darkPalette.sidebar.toLowerCase();
const DARK_RAISED = darkPalette.raised.toLowerCase();

const LIGHT_UNIQUE_COLORS = new Set([
  LIGHT_ACCENT,
  LIGHT_BORDER,
  LIGHT_SIDEBAR,
  LIGHT_RAISED,
  mineralPalette.foreground.toLowerCase(),
  mineralPalette.mutedForeground.toLowerCase(),
  mineralPalette.foregroundExtraMuted.toLowerCase(),
]);
const DARK_UNIQUE_COLORS = new Set([
  DARK_ACCENT,
  DARK_BG,
  DARK_BORDER,
  DARK_SIDEBAR,
  DARK_RAISED,
  darkPalette.foreground.toLowerCase(),
  darkPalette.mutedForeground.toLowerCase(),
  darkPalette.foregroundExtraMuted.toLowerCase(),
]);
const HEX_COLOR = /^#[0-9a-f]{3,8}$/i;

const SIDEBAR_NAV_IDS = new Set([
  "sidebar-global-new-workspace",
  "sidebar-sessions",
  "sidebar-search",
  "sidebar-schedules",
]);
const EXPLORER_BG_IDS = new Set([
  "workspace-explorer-sidebar",
  "changes-header",
  "file-explorer-tree-scroll",
  "changes-file-tree",
]);
const EXPLORER_TOOLBAR_IDS = new Set([
  "files-pane-header",
  "changes-repository-header",
]);
const SPLIT_PRIMARY_IDS = new Set([
  "changes-primary-cta",
  "workspace-open-in-editor-primary",
]);
const SPLIT_CARET_IDS = new Set([
  "changes-primary-cta-caret",
  "workspace-open-in-editor-caret",
]);
const STATUS_PREFIX = "sidebar-status-group-";
const STATUS_BUCKETS = new Set(["running", "needs_input", "attention", "done", "failed"]);

const HIDDEN_STYLE: StyleObj = { display: "none" };
const READ_ONLY_BORDER: StyleObj = { borderStyle: "dotted" };
const SIDEBAR_NAV_STYLE: StyleObj = { minHeight: 34, borderRadius: 7 };
const STATUS_GROUP_STYLE: StyleObj = { minHeight: 32, borderRadius: 7 };
const CHIP_STYLE: StyleObj = { height: 24, paddingHorizontal: 7, borderRadius: 8 };
const ATTACH_STYLE: StyleObj = { borderRadius: 8 };
const TRANSPARENT_INPUT: StyleObj = { backgroundColor: "transparent" };
const TABS_SCROLL_CONTENT: StyleObj = {
  flexDirection: "row",
  alignItems: "center",
  paddingHorizontal: 4,
  paddingVertical: 0,
  minHeight: 39,
};
const WIDE_TITLE_GROUP: StyleObj = {
  minWidth: 0,
  overflow: "hidden",
  flexShrink: 1,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "flex-start",
  gap: 10,
};
const USER_BUBBLE_STYLE: StyleObj = {
  borderRadius: 6,
  paddingVertical: 12,
  paddingHorizontal: 15,
};

function createThemeStyles(mode: ThemeMode, p: ConductorPalette) {
  const shadowColor = mode === "dark" ? "#000000" : "#2c2826";
  const tabBase: StyleObj = {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
  };
  const headerRowBase: StyleObj = {
    position: "relative",
    height: 40,
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: p.sidebar,
    borderBottomWidth: 1,
  };
  const cardBase: StyleObj = {
    flexShrink: 1,
    flexDirection: "column",
    gap: 14,
    backgroundColor: p.raised,
    borderWidth: 1,
    borderRadius: 14,
    paddingTop: 12,
    paddingBottom: 10,
    paddingLeft: 14,
    paddingRight: 10,
    shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: mode === "dark" ? 0.2 : 0.06,
    shadowRadius: 3,
    elevation: 1,
  };
  return {
    palette: p,
    headerDock: { backgroundColor: p.sidebar } as StyleObj,
    headerRow: { ...headerRowBase, borderBottomColor: p.border } as StyleObj,
    headerRowBorderless: { ...headerRowBase, borderBottomColor: "transparent" } as StyleObj,
    compactHeader: {
      paddingHorizontal: 12,
      backgroundColor: p.sidebar,
      borderBottomWidth: 1,
      borderBottomColor: p.border,
    } as StyleObj,
    headerTitle: {
      flexShrink: 1,
      minWidth: 0,
      fontWeight: "500",
      fontSize: 14,
      lineHeight: 18,
      color: p.foreground,
    } as StyleObj,
    headerSubtitle: {
      flexShrink: 1,
      minWidth: 0,
      fontSize: 12,
      lineHeight: 16,
      color: p.secondaryText,
    } as StyleObj,
    subtitleDivider: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      minWidth: 0,
      flexShrink: 1,
      paddingLeft: 10,
      borderLeftWidth: 1,
      borderLeftColor: p.border,
    } as StyleObj,
    splitContainer: {
      height: 26,
      flexDirection: "row",
      alignItems: "stretch",
      overflow: "hidden",
      backgroundColor: p.background,
      borderWidth: 1,
      borderColor: p.controlEdge,
      borderRadius: 5,
      shadowColor,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: mode === "dark" ? 0.22 : 0.09,
      shadowRadius: 2,
      elevation: 1,
    } as StyleObj,
    splitPrimaryIdle: {
      height: 24,
      paddingHorizontal: 8,
      justifyContent: "center",
      alignItems: "center",
      position: "relative",
      backgroundColor: "transparent",
      borderWidth: 0,
    } as StyleObj,
    splitPrimaryPressed: {
      height: 24,
      paddingHorizontal: 8,
      justifyContent: "center",
      alignItems: "center",
      position: "relative",
      backgroundColor: p.sidebarSelected,
      borderWidth: 0,
    } as StyleObj,
    splitCaretIdle: {
      width: 24,
      height: 24,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "transparent",
      borderWidth: 0,
      borderLeftWidth: 1,
      borderLeftColor: p.controlEdge,
    } as StyleObj,
    splitCaretPressed: {
      width: 24,
      height: 24,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: p.sidebarSelected,
      borderWidth: 0,
      borderLeftWidth: 1,
      borderLeftColor: p.controlEdge,
    } as StyleObj,
    workspaceTabsRow: {
      minWidth: 0,
      height: 40,
      minHeight: 40,
      flexDirection: "row",
      alignItems: "center",
      overflow: "visible",
      backgroundColor: p.background,
      borderBottomWidth: 1,
      borderBottomColor: p.border,
      paddingHorizontal: 4,
    } as StyleObj,
    explorerTabsRow: {
      minWidth: 0,
      height: 40,
      minHeight: 40,
      flexDirection: "row",
      alignItems: "center",
      overflow: "visible",
      backgroundColor: p.sidebar,
      borderBottomWidth: 1,
      borderBottomColor: p.border,
    } as StyleObj,
    workspaceTabActive: {
      ...tabBase,
      position: "relative",
      height: 39,
      minHeight: 39,
      borderRadius: 4,
      backgroundColor: "transparent",
    } as StyleObj,
    workspaceTabIdle: {
      ...tabBase,
      position: "relative",
      height: 39,
      minHeight: 39,
      borderRadius: 4,
      backgroundColor: "transparent",
    } as StyleObj,
    workspaceTabHover: {
      ...tabBase,
      position: "relative",
      height: 39,
      minHeight: 39,
      borderRadius: 4,
      backgroundColor: p.surface3,
    } as StyleObj,
    workspaceTabIndicator: {
      position: "absolute",
      left: 4,
      right: 4,
      bottom: 0,
      height: 2,
      borderRadius: 1,
      backgroundColor: p.clay,
    } as StyleObj,
    explorerTabActive: {
      ...tabBase,
      height: 30,
      borderRadius: 7,
      backgroundColor: p.surface4,
      borderWidth: 1,
      borderColor: p.border,
    } as StyleObj,
    explorerTabIdle: {
      ...tabBase,
      height: 30,
      borderRadius: 7,
      backgroundColor: "transparent",
      borderWidth: 0,
    } as StyleObj,
    explorerTabHover: {
      ...tabBase,
      height: 30,
      borderRadius: 7,
      backgroundColor: p.sidebarHover,
      borderWidth: 0,
    } as StyleObj,
    tabLabelActive: {
      flexShrink: 1,
      minWidth: 0,
      fontSize: 13,
      fontWeight: "400",
      color: p.foreground,
    } as StyleObj,
    tabLabelIdle: {
      flexShrink: 1,
      minWidth: 0,
      fontSize: 13,
      fontWeight: "400",
      color: p.secondaryText,
    } as StyleObj,
    tabSwitcherBadge: {
      backgroundColor: p.surface4,
      borderColor: p.border,
      borderRadius: 5,
    } as StyleObj,
    sidebarSeparator: {
      borderBottomColor: p.border,
      backgroundColor: p.border,
    } as StyleObj,
    statusGroupTitle: {
      color: p.sidebarHeading,
      fontWeight: "500",
    } as StyleObj,
    statusRingTrack: { borderColor: p.running } as StyleObj,
    statusRingArc: { borderTopColor: p.running } as StyleObj,
    statusRingDot: { backgroundColor: p.running } as StyleObj,
    explorerBg: { backgroundColor: p.sidebar } as StyleObj,
    explorerToolbar: {
      minHeight: 40,
      backgroundColor: p.sidebar,
      borderBottomColor: p.border,
    } as StyleObj,
    filesToolbar: {
      minHeight: 40,
      backgroundColor: p.sidebar,
      borderBottomColor: p.border,
      paddingHorizontal: 12,
    } as StyleObj,
    composerCard: {
      ...cardBase,
      borderColor: p.border,
    } as StyleObj,
    composerCardFocused: {
      ...cardBase,
      borderColor: p.focusBorder,
    } as StyleObj,
    sendEnabled: { backgroundColor: p.foreground, opacity: 1 } as StyleObj,
    sendPressed: { backgroundColor: p.message, opacity: 1 } as StyleObj,
    sendDisabled: { backgroundColor: p.disabledAction, opacity: 1 } as StyleObj,
    userMessageText: { color: p.message, fontSize: 14, lineHeight: 20 } as StyleObj,
  };
}

type ThemeStyles = ReturnType<typeof createThemeStyles>;

const THEME_STYLES: Record<ThemeMode, ThemeStyles> = {
  light: createThemeStyles("light", conductorPalettes.light),
  dark: createThemeStyles("dark", conductorPalettes.dark),
};

let activeMode: ThemeMode | null = null;
const statusIconWrappers = new WeakMap<Function, Function>();
const wrappedStyleFns = new WeakSet<Function>();

function statusColorFor(palette: ConductorPalette, bucket: string): string | undefined {
  switch (bucket) {
    case "running": return palette.running;
    case "needs_input": return palette.needsInput;
    case "attention": return palette.attention;
    case "done": return palette.done;
    case "failed": return palette.failed;
    default: return undefined;
  }
}

function isElement(value: unknown): value is AnyElement {
  return isValidElement(value);
}

function flattenStyle(value: unknown, out: unknown[] = []): unknown[] {
  if (!value) return out;
  if (Array.isArray(value)) {
    for (const item of value) flattenStyle(item, out);
  } else {
    out.push(value);
  }
  return out;
}

function hasStyle(existing: unknown, target: StyleObj): boolean {
  if (existing === target) return true;
  if (Array.isArray(existing)) {
    for (const item of existing) {
      if (hasStyle(item, target)) return true;
    }
    return false;
  }
  return typeof existing === "function" && wrappedStyleFns.has(existing);
}

function mergeStyle(existing: unknown, extra: StyleObj): unknown {
  if (hasStyle(existing, extra)) return existing;
  if (typeof existing === "function") {
    const fn = (state: unknown) => {
      const resolved = (existing as (s: unknown) => unknown)(state);
      const flat = flattenStyle(resolved);
      return flat.length ? [...flat, extra] : extra;
    };
    wrappedStyleFns.add(fn);
    return fn;
  }
  const flat = flattenStyle(existing);
  return flat.length ? [...flat, extra] : extra;
}

function mergeStyleWithState(
  existing: unknown,
  compute: (state: { pressed?: boolean; hovered?: boolean; open?: boolean }) => StyleObj,
): unknown {
  if (typeof existing === "function") {
    if (wrappedStyleFns.has(existing)) return existing;
    const fn = (state: { pressed?: boolean; hovered?: boolean; open?: boolean } = {}) => {
      const resolved = (existing as (s: unknown) => unknown)(state);
      const extra = compute(state);
      const flat = flattenStyle(resolved);
      return flat.length ? [...flat, extra] : extra;
    };
    wrappedStyleFns.add(fn);
    return fn;
  }
  const extra = compute({});
  return mergeStyle(existing, extra);
}

function readColorFromStyle(style: unknown, key: string): string | undefined {
  if (!style || typeof style !== "object") return undefined;
  if (Array.isArray(style)) {
    for (let i = style.length - 1; i >= 0; i--) {
      const found = readColorFromStyle(style[i], key);
      if (found) return found;
    }
    return undefined;
  }
  const value = (style as Record<string, unknown>)[key];
  return typeof value === "string" ? value.toLowerCase() : undefined;
}

function sniffColorString(color: string, allowClear: boolean): boolean {
  const lower = color.toLowerCase();
  if (LIGHT_UNIQUE_COLORS.has(lower)) {
    activeMode = "light";
    return true;
  }
  if (DARK_UNIQUE_COLORS.has(lower)) {
    activeMode = "dark";
    return true;
  }
  if (allowClear && HEX_COLOR.test(lower) && lower !== "#ffffff" && lower !== "#fff") {
    activeMode = null;
    return true;
  }
  return false;
}

function sniffThemeFromColors(style: unknown, keys: readonly string[]): void {
  for (const key of keys) {
    const color = readColorFromStyle(style, key);
    if (!color) continue;
    if (sniffColorString(color, true)) return;
  }
}

export function syncNativeTheme(theme: PluginTheme | null | undefined): void {
  if (!theme?.colors) return;
  const accent = theme.colors.accent?.toLowerCase();
  const border = theme.colors.border?.toLowerCase();
  const surface0 = theme.colors.surface0?.toLowerCase();
  if (accent === LIGHT_ACCENT && border === LIGHT_BORDER) {
    activeMode = "light";
  } else if (accent === DARK_ACCENT && surface0 === DARK_BG) {
    activeMode = "dark";
  } else {
    activeMode = null;
  }
}

export function getActiveNativeTheme(): ThemeMode | null {
  return activeMode;
}

function isWideLayout(): boolean {
  try {
    return Dimensions.get("window").width >= 600;
  } catch {
    return false;
  }
}

function wrapStatusIconComponent(origFn: Function): Function {
  const cached = statusIconWrappers.get(origFn);
  if (cached) return cached;
  const wrapped = function ConductorStatusIcon(props: AnyProps) {
    const el = (origFn as (p: AnyProps) => unknown)(props);
    if (!activeMode || !isElement(el) || typeof props?.bucket !== "string") return el;
    const color = statusColorFor(conductorPalettes[activeMode], props.bucket);
    if (!color) return el;
    const origUni = el.props?.uniProps;
    const nextUni = typeof origUni === "function"
      ? (t: unknown, rt: unknown) => {
          const base = (origUni as (a: unknown, b: unknown) => unknown)(t, rt);
          return base && typeof base === "object" ? { ...(base as Record<string, unknown>), color } : { color };
        }
      : origUni;
    return cloneElement(el, { color, ...(nextUni !== undefined ? { uniProps: nextUni } : {}) });
  };
  statusIconWrappers.set(origFn, wrapped);
  return wrapped;
}

function styleChildElement(child: unknown, styleExtra: StyleObj): unknown {
  if (!isElement(child)) return child;
  const nextStyle = mergeStyle(child.props.style, styleExtra);
  return nextStyle === child.props.style ? child : cloneElement(child, { style: nextStyle });
}

function patchStatusRing(props: AnyProps, styles: ThemeStyles): AnyProps {
  if (!Array.isArray(props.children) || props.children.length < 3) return props;
  const [track, rotator, centerDot, ...rest] = props.children;
  const nextTrack = styleChildElement(track, styles.statusRingTrack);
  let nextRotator = rotator;
  if (isElement(rotator) && isElement(rotator.props.children)) {
    const nextArc = styleChildElement(rotator.props.children, styles.statusRingArc);
    if (nextArc !== rotator.props.children) {
      nextRotator = cloneElement(rotator, { children: nextArc });
    }
  }
  const nextCenter = styleChildElement(centerDot, styles.statusRingDot);
  return { ...props, children: [nextTrack, nextRotator, nextCenter, ...rest] };
}

function extractTabSize(resolved: unknown): StyleObj | undefined {
  const flat = flattenStyle(resolved);
  for (let i = flat.length - 1; i >= 0; i--) {
    const item = flat[i];
    if (
      item
      && typeof item === "object"
      && ("width" in item || "minWidth" in item || "maxWidth" in item)
      && !("uni__dependencies" in item)
    ) {
      return item as StyleObj;
    }
  }
  return undefined;
}

function replaceTabStyle(
  existing: unknown,
  compute: (state: { pressed?: boolean; hovered?: boolean; open?: boolean }) => StyleObj,
): unknown {
  if (typeof existing === "function") {
    if (wrappedStyleFns.has(existing)) return existing;
    const fn = (state: { pressed?: boolean; hovered?: boolean; open?: boolean } = {}) => {
      const resolved = (existing as (s: unknown) => unknown)(state);
      const size = extractTabSize(resolved);
      const next = compute(state);
      return size ? [size, next] : next;
    };
    wrappedStyleFns.add(fn);
    return fn;
  }
  const size = extractTabSize(existing);
  const next = compute({});
  return size ? [size, next] : next;
}

function patchHeaderDock(props: AnyProps, styles: ThemeStyles): AnyProps {
  if (props.style === styles.headerDock) return props;
  let nextChildren = props.children;
  if (isElement(props.children)) {
    const innerView = props.children;
    let nextSafeArea = innerView.props.children;
    if (isElement(nextSafeArea) && "placement" in nextSafeArea.props && "style" in nextSafeArea.props) {
      const saStyle = nextSafeArea.props.style;
      const borderless = Array.isArray(saStyle) && Boolean(saStyle[1]);
      nextSafeArea = cloneElement(nextSafeArea, {
        style: borderless ? styles.headerRowBorderless : styles.headerRow,
      });
    }
    nextChildren = cloneElement(innerView, {
      style: mergeStyle(innerView.props.style, styles.headerDock),
      children: nextSafeArea,
    });
  }
  return {
    ...props,
    style: styles.headerDock,
    children: nextChildren,
  };
}

function patchComposerInputWrapper(existing: unknown, styles: ThemeStyles): unknown {
  const focused = Array.isArray(existing) && Boolean(existing[3]);
  const readOnly = Array.isArray(existing) && Boolean(existing[2]);
  const base = focused ? styles.composerCardFocused : styles.composerCard;
  const trailing: unknown[] = [];
  if (Array.isArray(existing)) {
    for (let i = 4; i < existing.length; i++) {
      const entry = existing[i];
      if (!entry) continue;
      if (typeof entry === "object" && "uni__dependencies" in (entry as Record<string, unknown>)) continue;
      trailing.push(entry);
    }
  }
  if (!readOnly && trailing.length === 0) return base;
  return [base, ...(readOnly ? [READ_ONLY_BORDER] : []), ...trailing];
}

function patchWorkspaceTabsRow(props: AnyProps, styles: ThemeStyles): AnyProps {
  const isSidebar = Array.isArray(props.style) && Boolean(props.style[1]);
  if (isSidebar) {
    return { ...props, style: styles.explorerTabsRow };
  }
  let nextChildren = props.children;
  if (Array.isArray(props.children)) {
    nextChildren = props.children.map((child) => {
      if (!isElement(child)) return child;
      const inner = child.props.children;
      if (Array.isArray(inner)) {
        const scroll = inner[0];
        if (!isElement(scroll) || scroll.props.testID !== "workspace-tabs-scroll") return child;
        const patchedScroll = cloneElement(scroll, {
          contentContainerStyle: TABS_SCROLL_CONTENT,
        });
        return cloneElement(child, { children: [patchedScroll, ...inner.slice(1)] });
      }
      if (isElement(inner) && inner.props.testID === "workspace-tabs-scroll") {
        return cloneElement(child, {
          children: cloneElement(inner, {
            contentContainerStyle: TABS_SCROLL_CONTENT,
          }),
        });
      }
      return child;
    });
  }
  return {
    ...props,
    style: styles.workspaceTabsRow,
    children: nextChildren,
  };
}

function patchWorkspaceTab(
  props: AnyProps,
  styles: ThemeStyles,
  origJsx: JsxFn,
): AnyProps {
  const child = props.children;
  // Match only the outer ContextMenuTrigger whose child is the tab content (<Ke tabLabelStyle backdrop />),
  // never its forwarded inner PressHighlight.
  if (!isElement(child) || !("tabLabelStyle" in child.props)) return props;

  const selected = props["aria-selected"] === true
    || (typeof props.accessibilityState === "object"
      && props.accessibilityState !== null
      && (props.accessibilityState as { selected?: boolean }).selected === true);
  const backdrop = child.props?.backdrop;
  const isExplorer = typeof backdrop === "string" && backdrop.startsWith("surfaceSidebar");

  const nextChild = cloneElement(child, {
    tabLabelStyle: selected ? styles.tabLabelActive : styles.tabLabelIdle,
    ...(!isExplorer ? { backdrop: "surface0" } : {}),
  });

  if (isExplorer) {
    return {
      ...props,
      style: replaceTabStyle(props.style, ({ pressed, hovered }) => (
        selected
          ? styles.explorerTabActive
          : pressed || hovered
            ? styles.explorerTabHover
            : styles.explorerTabIdle
      )),
      children: nextChild,
    };
  }

  const indicator = selected
    ? origJsx(
        View,
        { pointerEvents: "none", style: styles.workspaceTabIndicator },
        "__conductor_tab_indicator",
      )
    : null;

  return {
    ...props,
    style: replaceTabStyle(props.style, ({ pressed, hovered }) => (
      selected
        ? styles.workspaceTabActive
        : pressed || hovered
          ? styles.workspaceTabHover
          : styles.workspaceTabIdle
    )),
    children: indicator
      ? [cloneElement(nextChild, { key: "__conductor_tab_body" }), indicator]
      : nextChild,
  };
}

function patchStatusGroupRow(props: AnyProps, styles: ThemeStyles): AnyProps {
  if (hasStyle(props.style, STATUS_GROUP_STYLE)) return props;
  let nextChildren = props.children;
  if (isElement(props.children) && Array.isArray(props.children.props.children)) {
    const [leadingSlot, titleGroup, ...rest] = props.children.props.children;
    const nextTitleGroup = isElement(titleGroup) && isElement(titleGroup.props.children)
      ? cloneElement(titleGroup, {
          children: styleChildElement(titleGroup.props.children, styles.statusGroupTitle),
        })
      : titleGroup;
    nextChildren = cloneElement(props.children, {
      children: [leadingSlot, nextTitleGroup, ...rest],
    });
  }
  return {
    ...props,
    style: mergeStyle(props.style, STATUS_GROUP_STYLE),
    children: nextChildren,
  };
}

function patchUserMessage(props: AnyProps, styles: ThemeStyles): AnyProps {
  if (!Array.isArray(props.children) || !isElement(props.children[0])) return props;
  const content = props.children[0];
  if (!Array.isArray(content.props.children) || content.props.children.length < 2) return props;
  const [sentBy, bubble, ...restContent] = content.props.children;
  if (!isElement(bubble) || hasStyle(bubble.props.style, USER_BUBBLE_STYLE)) return props;

  let nextBubbleChildren = bubble.props.children;
  if (isElement(nextBubbleChildren) && Array.isArray(nextBubbleChildren.props.children)) {
    nextBubbleChildren = cloneElement(nextBubbleChildren, {
      children: nextBubbleChildren.props.children.map((part: unknown, idx: number) => (
        idx === 2 && isElement(part) ? styleChildElement(part, styles.userMessageText) : part
      )),
    });
  }

  const nextBubble = cloneElement(bubble, {
    style: mergeStyle(bubble.props.style, USER_BUBBLE_STYLE),
    children: nextBubbleChildren,
  });
  const nextContent = cloneElement(content, {
    children: [sentBy, nextBubble, ...restContent],
  });
  return { ...props, children: [nextContent, ...props.children.slice(1)] };
}

function patchCompactHeader(props: AnyProps, styles: ThemeStyles): AnyProps | null {
  if (hasStyle(props.style, styles.compactHeader)) return null;
  if (!isElement(props.children) || !Array.isArray(props.children.props.children)) return null;
  const rowChildren = props.children.props.children;
  if (rowChildren.length < 2 || !isElement(rowChildren[1])) return null;
  const titleWrapper = rowChildren[1].props?.children;
  if (!isElement(titleWrapper) || titleWrapper.props?.titleTestID !== "workspace-header-title") return null;
  const insetStyle = Array.isArray(props.style) ? props.style.slice(1).filter(Boolean) : [];
  return {
    ...props,
    style: insetStyle.length ? [styles.compactHeader, ...insetStyle] : styles.compactHeader,
  };
}

function transformCall(
  orig: JsxFn,
  origJsx: JsxFn,
  type: unknown,
  props: AnyProps | null,
  key?: unknown,
): unknown {
  if (!props || typeof props !== "object") return orig(type, props, key);

  const testID = typeof props.testID === "string" ? props.testID : undefined;

  // Sniff active theme synchronously from Paseo's own resolved Unistyles tokens
  // so frame 0 (including Sidebar before a workspace opens) stays accurate.
  if (typeof props.color === "string" && props.color.startsWith("#")) {
    sniffColorString(props.color, false);
  }
  if (testID === "workspace-tabs-row") {
    const baseStyle = Array.isArray(props.style) ? props.style[0] : props.style;
    sniffThemeFromColors(baseStyle, ["borderBottomColor"]);
  } else if (testID === "workspace-explorer-sidebar") {
    sniffThemeFromColors(props.style, ["backgroundColor"]);
  } else if (testID === "composer-dock-header" && isElement(props.children)) {
    sniffThemeFromColors(props.children.props.style, ["borderBottomColor"]);
    const safeArea = props.children.props.children;
    if (isElement(safeArea)) {
      const saStyle = Array.isArray(safeArea.props.style) ? safeArea.props.style[0] : safeArea.props.style;
      sniffThemeFromColors(saStyle, ["borderBottomColor"]);
    }
  } else if (testID === "sidebar-nav-separator" && "style" in props) {
    sniffThemeFromColors(props.style, ["borderBottomColor", "backgroundColor"]);
  } else if (props.panel === "agent-list" && "panelStyle" in props) {
    sniffThemeFromColors(props.panelStyle, ["backgroundColor"]);
  }

  if (!activeMode) return orig(type, props, key);
  const styles = THEME_STYLES[activeMode];
  const palette = styles.palette;

  // 1. Elements matched by explicit testID
  if (testID) {
    if (testID === "composer-diff-stat-pill") {
      return orig(type, { ...props, style: HIDDEN_STYLE }, key);
    }

    if (testID === "workspace-tabs-row") {
      return orig(type, patchWorkspaceTabsRow(props, styles), key);
    }

    if (testID.startsWith("workspace-tab-") && "aria-selected" in props) {
      return orig(type, patchWorkspaceTab(props, styles, origJsx), key);
    }

    if (testID === "workspace-tab-switcher-trigger") {
      return orig(
        type,
        { ...props, children: styleChildElement(props.children, styles.tabSwitcherBadge) },
        key,
      );
    }

    if (testID === "composer-dock-header") {
      return orig(type, patchHeaderDock(props, styles), key);
    }

    if (testID === "workspace-header-title") {
      return orig(type, { ...props, style: styles.headerTitle }, key);
    }

    if (testID === "workspace-header-subtitle") {
      return orig(type, { ...props, style: styles.headerSubtitle }, key);
    }

    if (SPLIT_PRIMARY_IDS.has(testID)) {
      const disabled = Boolean(props.disabled);
      const nextStyle = ({ pressed, hovered }: { pressed?: boolean; hovered?: boolean } = {}) => {
        const base = !disabled && (pressed || hovered) ? styles.splitPrimaryPressed : styles.splitPrimaryIdle;
        return disabled ? [base, { opacity: 0.6 }] : base;
      };
      return orig(type, { ...props, style: nextStyle }, key);
    }

    if (SPLIT_CARET_IDS.has(testID)) {
      const nextStyle = ({ pressed, hovered }: { pressed?: boolean; hovered?: boolean } = {}) => (
        pressed || hovered ? styles.splitCaretPressed : styles.splitCaretIdle
      );
      return orig(type, { ...props, style: nextStyle }, key);
    }

    if (SIDEBAR_NAV_IDS.has(testID) && "accessibilityRole" in props) {
      return orig(type, { ...props, style: mergeStyle(props.style, SIDEBAR_NAV_STYLE) }, key);
    }

    if (testID === "sidebar-nav-separator" && "style" in props) {
      return orig(type, { ...props, style: mergeStyle(props.style, styles.sidebarSeparator) }, key);
    }

    if (testID.startsWith(STATUS_PREFIX) && STATUS_BUCKETS.has(testID.slice(STATUS_PREFIX.length))) {
      return orig(type, patchStatusGroupRow(props, styles), key);
    }

    if (testID === "status-ring") {
      return orig(type, patchStatusRing(props, styles), key);
    }

    if (EXPLORER_BG_IDS.has(testID)) {
      return orig(type, { ...props, style: mergeStyle(props.style, styles.explorerBg) }, key);
    }

    if (EXPLORER_TOOLBAR_IDS.has(testID)) {
      const barStyle = testID === "files-pane-header" ? styles.filesToolbar : styles.explorerToolbar;
      return orig(type, { ...props, style: mergeStyle(props.style, barStyle) }, key);
    }

    if (testID === "mode-control") {
      return orig(
        type,
        {
          ...props,
          ...("showCaret" in props ? { showCaret: false } : {}),
          style: mergeStyle(props.style, CHIP_STYLE),
        },
        key,
      );
    }

    if (testID === "agent-thinking-selector") {
      return orig(
        type,
        {
          ...props,
          ...("showCaret" in props ? { showCaret: false } : {}),
          ...("chevron" in props ? { chevron: null } : {}),
          style: mergeStyle(props.style, CHIP_STYLE),
        },
        key,
      );
    }

    if (testID === "combined-model-selector") {
      return orig(
        type,
        {
          ...props,
          ...("chevron" in props ? { chevron: null } : {}),
          style: mergeStyle(props.style, CHIP_STYLE),
        },
        key,
      );
    }

    if (testID === "message-input-attach-button" || testID.startsWith("agent-feature-")) {
      return orig(type, { ...props, style: mergeStyle(props.style, ATTACH_STYLE) }, key);
    }

    if (testID === "user-message") {
      return orig(type, patchUserMessage(props, styles), key);
    }

    return orig(type, props, key);
  }

  // 2. ComposerInputPresentation card (inputWrapperStyle)
  if (
    "inputWrapperStyle" in props
    && "surface" in props
    && "toolbar" in props
    && !props.fullscreen
  ) {
    return orig(
      type,
      { ...props, inputWrapperStyle: patchComposerInputWrapper(props.inputWrapperStyle, styles) },
      key,
    );
  }

  // 3. Composer Send / Stop action wrapper
  if ("sendButtonCombinedStyle" in props && "isSendButtonDisabled" in props) {
    const disabled = Boolean(props.isSendButtonDisabled);
    return orig(
      type,
      {
        ...props,
        sendButtonCombinedStyle: mergeStyleWithState(
          props.sendButtonCombinedStyle,
          ({ pressed }) => (disabled ? styles.sendDisabled : pressed ? styles.sendPressed : styles.sendEnabled),
        ),
      },
      key,
    );
  }

  // 4. Composer TextInput placeholder & transparent surface
  if (
    props.multiline === true
    && "onPasteImages" in props
    && typeof props.placeholder === "string"
  ) {
    return orig(
      type,
      {
        ...props,
        placeholderTextColor: palette.placeholder,
        style: mergeStyle(props.style, TRANSPARENT_INPUT),
      },
      key,
    );
  }

  // 5. Status group leading icon component ({ bucket })
  if (
    typeof type === "function"
    && typeof props.bucket === "string"
    && STATUS_BUCKETS.has(props.bucket)
    && !("children" in props)
    && !("collapsed" in props)
  ) {
    return orig(wrapStatusIconComponent(type), props, key);
  }

  // 6. Structural containers matched by direct children
  if (Array.isArray(props.children) && props.children.length >= 2) {
    const first = props.children[0];
    if (isElement(first)) {
      const firstId = typeof first.props?.testID === "string" ? first.props.testID : undefined;

      // Split header CTA container (Commit | v, Open in editor | v)
      if (firstId && SPLIT_PRIMARY_IDS.has(firstId)) {
        return orig(type, { ...props, style: styles.splitContainer }, key);
      }

      // Sidebar header nav row wrapper
      if (firstId && SIDEBAR_NAV_IDS.has(firstId)) {
        return orig(type, { ...props, style: mergeStyle(props.style, SIDEBAR_NAV_STYLE) }, key);
      }

      // Wide header title + project row group
      if (firstId === "workspace-header-title" && isWideLayout()) {
        return orig(type, { ...props, style: WIDE_TITLE_GROUP }, key);
      }

      // Wide header project subtitle divider
      if (firstId === "workspace-header-subtitle" && isWideLayout()) {
        return orig(type, { ...props, style: styles.subtitleDivider }, key);
      }

      // Active workspace tab close scrim (match transparent tab over background)
      const second = props.children[1];
      if (
        (first.props?.backdrop === "surface2" || first.props?.backdrop === "surface1")
        && !first.props?.testID
        && isElement(second)
        && second.props?.accessibilityRole === "button"
      ) {
        return orig(
          type,
          {
            ...props,
            children: [cloneElement(first, { backdrop: "surface0" }), ...props.children.slice(1)],
          },
          key,
        );
      }
    }
  }

  // 7. Compact mobile header (< 600dp)
  if ("style" in props && isElement(props.children)) {
    const compactHeader = patchCompactHeader(props, styles);
    if (compactHeader) return orig(type, compactHeader, key);
  }

  return orig(type, props, key);
}

function isPatchableProp(desc: PropertyDescriptor | undefined): boolean {
  return Boolean(desc && (desc.writable || desc.configurable));
}

function assignRuntimeProp(target: JsxRuntimeLike, key: "jsx" | "jsxs", desc: PropertyDescriptor | undefined, value: JsxFn): void {
  if (desc?.writable) {
    target[key] = value;
  } else if (desc?.configurable) {
    Object.defineProperty(target, key, { value, writable: true, enumerable: true, configurable: true });
  }
}

export function resolveWritableJsxRuntime(mod: unknown): JsxRuntimeLike | undefined {
  const candidates: unknown[] = [];
  if (mod && typeof mod === "object" && "default" in mod) {
    candidates.push((mod as { default?: unknown }).default);
  }
  candidates.push(mod);

  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== "object") continue;
    const obj = candidate as JsxRuntimeLike;
    if (typeof obj.jsx !== "function" && typeof obj.jsxs !== "function") continue;
    const jsxDesc = Object.getOwnPropertyDescriptor(obj, "jsx");
    const jsxsDesc = Object.getOwnPropertyDescriptor(obj, "jsxs");
    if (isPatchableProp(jsxDesc) || isPatchableProp(jsxsDesc)) return obj;
  }
  return undefined;
}

export function patchJsxRuntime(jsxRuntime: unknown): () => void {
  const target = resolveWritableJsxRuntime(jsxRuntime);
  if (!target) return () => {};

  const jsxDesc = Object.getOwnPropertyDescriptor(target, "jsx");
  const jsxsDesc = Object.getOwnPropertyDescriptor(target, "jsxs");
  const origJsx = target.jsx;
  const origJsxs = target.jsxs;

  const wrap = (orig: JsxFn): JsxFn => function conductorJsx(type, props, key) {
    try {
      return transformCall(orig, origJsx, type, props, key);
    } catch {
      return orig(type, props, key);
    }
  };

  const nextJsx = wrap(origJsx);
  const nextJsxs = origJsxs === origJsx ? nextJsx : wrap(origJsxs);

  if (isPatchableProp(jsxDesc)) assignRuntimeProp(target, "jsx", jsxDesc, nextJsx);
  if (isPatchableProp(jsxsDesc)) assignRuntimeProp(target, "jsxs", jsxsDesc, nextJsxs);

  return () => {
    if (target.jsx === nextJsx) {
      if (jsxDesc) Object.defineProperty(target, "jsx", jsxDesc);
      else target.jsx = origJsx;
    }
    if (target.jsxs === nextJsxs) {
      if (jsxsDesc) Object.defineProperty(target, "jsxs", jsxsDesc);
      else target.jsxs = origJsxs;
    }
  };
}

export function installNativeStyles(): () => void {
  if (Platform.OS === "web") return () => {};
  try {
    const jsxRuntime = require("react/jsx-runtime");
    return patchJsxRuntime(jsxRuntime);
  } catch (error) {
    console.warn("[conductor-theme] Native JSX styling unavailable", error);
    return () => {};
  }
}
