import { colors } from "./workspace-colors";

const statusColors = {
  running: colors.running,
  needs_input: colors.needsInput,
  attention: colors.attention,
  done: colors.done,
  failed: colors.failed,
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
export const statusStyles = `
  ${statusGroups} {
    min-height: 32px;
    border-radius: 7px !important;
  }

  ${statusColorRules}

  ${statusGroups} [dir] {
    color: ${colors.sidebarHeading} !important;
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
`;
