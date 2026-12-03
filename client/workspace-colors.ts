import { darkPalette, mineralPalette } from "./palette";

const light = {
  ...mineralPalette,
  clay: "#cca694",
  message: "#594545",
  secondaryText: "#756e6a",
  sidebarHeading: "#595656",
  placeholder: "#78726e",
  disabledAction: "#c5c3c1",
  mutedIcon: "#8b837f",
  timing: "#8e8885",
  controlEdge: "#e7e7e7",
  pickerEdge: "#eeece9",
  pickerSurface: "#faf9f7",
  pickerFocus: "#a99a8f",
  focusBorder: "#d7cdc8",
  divider: "#dddbda",
  chip: "#efeeee",
  link: "#906e69",
  usage: "#a1a1aa",
  menuHover: "#f3f3f3",
  menuEdge: "#f3f3f2",
  fileIcon: "#00c950",
  added: "#16a249",
  removed: "#dc2828",
  running: "#aa7c00",
  needsInput: "#65538d",
  attention: "#258846",
  done: "#a97661",
  failed: "#a54143",
  shadow: "44 40 38",
};

const dark: typeof light = {
  ...darkPalette,
  clay: "#d7a68e",
  message: "#e6c5b6",
  secondaryText: "#b6aaa3",
  sidebarHeading: "#d1c6bf",
  placeholder: "#ad9e96",
  disabledAction: "#746861",
  mutedIcon: "#ac9e97",
  timing: "#a49790",
  controlEdge: "#49413b",
  pickerEdge: "#49413b",
  pickerSurface: "#2b2623",
  pickerFocus: "#b88f7d",
  focusBorder: "#866858",
  divider: "#564a43",
  chip: "#3b3430",
  link: "#d8a995",
  usage: "#ada19a",
  menuHover: "#362f2b",
  menuEdge: "#49413b",
  fileIcon: "#63cd89",
  added: "#74d89a",
  removed: "#f48d8d",
  running: "#e2b85d",
  needsInput: "#bca6ea",
  attention: "#77ce96",
  done: "#d7a68e",
  failed: "#f48d8d",
  shadow: "0 0 0",
};

export const colors = Object.fromEntries(
  Object.keys(light).map((key) => [key, `var(--conductor-${key})`])
) as Record<keyof typeof light, string>;

export const sidebarToken = "--colors-surface-sidebar";
const themeQuery = (sidebar: string) => `style(${sidebarToken}: ${sidebar})`;
export const workspaceThemeQuery = `${themeQuery(light.sidebar)} or ${themeQuery(dark.sidebar)}`;

export const workspaceColorStyles = [light, dark].map((theme) => `
  @container ${themeQuery(theme.sidebar)} {
    body {
      ${Object.entries(theme).map(([key, value]) => `--conductor-${key}: ${value};`).join("\n      ")}
    }
  }
`).join("\n");

export function isConductorSidebar(value: string) {
  const sidebar = value.trim();
  return sidebar === light.sidebar || sidebar === dark.sidebar;
}

export function usesConductorTheme(element: Element) {
  return isConductorSidebar(getComputedStyle(element).getPropertyValue(sidebarToken));
}

export const usageMeterStroke = [mineralPalette, darkPalette]
  .map(({ mutedForeground }) => `[stroke="${mutedForeground}" i]`).join(", ");
