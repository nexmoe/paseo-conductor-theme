import { detailColors, mineralPalette as palette } from "./palette";

const statusColors = {
  running: "#aa7c00",
  needs_input: "#65538d",
  attention: "#258846",
  done: "#a97661",
  failed: "#a54143",
};
const statusColorRules = Object.entries(statusColors).map(([bucket, color]) =>
  `[data-testid="sidebar-status-group-${bucket}"] { --mineral-status-color: ${color}; }`
).join("\n");
const statusGroups = `:is(${Object.keys(statusColors).map(
  (bucket) => `[data-testid="sidebar-status-group-${bucket}"]`
).join(", ")})`;
const runningRings = `:is(
  [data-testid="workspace-status-indicator-running"],
  [data-testid^="workspace-tab-"] [role="progressbar"],
  [data-testid="project-status-badge"]:has(> div > div:nth-child(2) > div)
)`;
const workspaceMenu = '[data-menu-surface="true"]:has([data-testid^="sidebar-workspace-menu-rename-"])';
const workspaceAction = `${workspaceMenu} [data-menu-item="true"]`;

export const statusStyles = `
  ${statusGroups} {
    min-height: 32px;
    border-radius: 7px !important;
  }

  ${statusColorRules}

  ${statusGroups} [dir] {
    color: ${detailColors.sidebarHeading} !important;
    font-weight: 500 !important;
  }

  /* The leading icon becomes a chevron on hover. */
  ${statusGroups}:not(:hover) svg,
  ${statusGroups}:not(:hover) svg [stroke]:not([stroke="none"]) {
    color: var(--mineral-status-color) !important;
    stroke: var(--mineral-status-color) !important;
  }

  /* StatusRing uses a track, rotating arc and center dot. */
  ${runningRings} > div > div:first-child {
    border-color: ${statusColors.running} !important;
  }

  ${runningRings} > div > div:nth-child(2) > div {
    border-top-color: ${statusColors.running} !important;
  }

  ${runningRings} > div > div:last-child {
    background-color: ${statusColors.running} !important;
  }

  ${workspaceMenu} {
    padding: 5px !important;
    background-color: ${palette.background} !important;
    border: 1px solid ${palette.border} !important;
    border-radius: 12px !important;
    box-shadow: 0 5px 18px rgb(44 40 38 / 11%) !important;
  }

  ${workspaceAction} {
    min-height: 33px;
    border-radius: 6px !important;
  }

  ${workspaceAction}:not([data-menu-disabled="true"]):is(:hover, :focus-visible) {
    background-color: ${palette.sidebarHover} !important;
  }

  ${workspaceAction}:is([data-testid^="sidebar-workspace-menu-mark-as-read-"], [data-testid^="sidebar-workspace-menu-mark-as-unread-"]) svg {
    color: #267047 !important;
    stroke: currentColor !important;
  }

  ${workspaceAction}[data-testid^="sidebar-workspace-menu-archive-"] svg {
    color: ${palette.accent} !important;
    stroke: currentColor !important;
  }
`;
