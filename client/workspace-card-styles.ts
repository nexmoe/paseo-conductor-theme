import { mineralPalette as palette } from "./palette";

const card = '[data-testid="workspace-hover-card"]';
const title = '[data-testid="hover-card-workspace-name"]';
const host = '[data-testid="hover-card-workspace-host"]';
const branch = '[data-testid="hover-card-workspace-branch"]';
const path = '[data-testid="hover-card-workspace-cwd"]';
const hostRow = `${card} > :has(> ${host})`;
const branchRow = `${card} > :has(> ${branch})`;
const pathRow = `${card} > :has(> ${path})`;
// DiffStat has no test ID in the hover card. Its two text values sit after the row icon.
const diffRow = `${card} > :not([role]):has(> :first-child + :last-child > :nth-child(2):last-child):not(:has(> ${host}, > ${branch}, > ${path}))`;
const metadataRows = `:is(${hostRow}, ${branchRow}, ${pathRow}, ${diffRow})`;
const copyRows = `:is(${branchRow}, ${pathRow})`;

export const workspaceCardStyles = `
  ${card} {
    inline-size: min(310px, calc(100dvw - 24px)) !important;
    padding: 12px 8px 8px !important;
    background-color: ${palette.background} !important;
    border: 1px solid ${palette.border} !important;
    border-radius: 12px !important;
    box-shadow: 0 6px 18px rgb(44 40 38 / 12%) !important;
  }

  ${card} > div:has(> ${title}) {
    padding: 0 7px 10px !important;
  }

  ${card} ${title} {
    font-size: 14px !important;
    font-weight: 600 !important;
    line-height: 20px;
    overflow-wrap: anywhere;
  }

  ${hostRow} { --mineral-card-label: "Host"; }
  ${branchRow} { --mineral-card-label: "Branch"; }
  ${pathRow} { --mineral-card-label: "Workspace folder"; }
  ${diffRow} { --mineral-card-label: "Changes"; }
  ${hostRow}:lang(zh) { --mineral-card-label: "主机"; }
  ${branchRow}:lang(zh) { --mineral-card-label: "分支"; }
  ${pathRow}:lang(zh) { --mineral-card-label: "工作区目录"; }
  ${diffRow}:lang(zh) { --mineral-card-label: "变更"; }

  ${metadataRows} {
    display: grid !important;
    grid-template-columns: 14px max-content minmax(0, 1fr);
    align-items: center;
    gap: 8px !important;
    min-height: 28px;
    padding: 4px 7px !important;
    border-radius: 5px;
  }

  ${metadataRows} > :first-child {
    grid-area: 1 / 1;
    inline-size: 14px;
  }

  ${metadataRows}::before {
    content: var(--mineral-card-label);
    grid-area: 1 / 2;
    justify-self: start;
    text-align: start;
    white-space: nowrap;
    font-size: 12px;
    color: ${palette.mutedForeground};
  }

  ${metadataRows} > :last-child {
    grid-area: 1 / 3;
  }

  ${card} :is(${host}, ${branch}) {
    min-inline-size: 0;
    margin-inline-start: auto;
    color: ${palette.foreground} !important;
    text-align: end;
  }

  ${diffRow} > :last-child {
    margin-inline-start: auto;
    font-variant-numeric: tabular-nums;
  }

  ${branchRow}, ${card}:not(:has(${branch})) > :has(> ${path}) {
    margin-block-start: 5px;
    border-block-start: 1px solid ${palette.border};
    border-start-start-radius: 0;
    border-start-end-radius: 0;
  }

  ${pathRow} {
    grid-template-columns: 14px minmax(0, 1fr);
    row-gap: 4px !important;
  }

  ${card} ${path} {
    grid-area: 2 / 2 !important;
    color: ${palette.foreground} !important;
    font-family: ui-monospace, Menlo, monospace !important;
    font-size: 11px !important;
    align-self: stretch;
  }

  ${copyRows}:hover {
    background-color: ${palette.sidebarHover};
  }

  ${copyRows}:focus-visible {
    outline: 2px solid ${palette.ring};
    outline-offset: -2px;
  }
`;
