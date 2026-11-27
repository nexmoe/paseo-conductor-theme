import { detailColors, mineralPalette as palette } from "./palette";

export const workspaceCardSelector = '[data-testid="workspace-hover-card"]';
export const workspaceCardTitleSelector = '[data-testid="hover-card-workspace-name"]';

const card = workspaceCardSelector;
const title = workspaceCardTitleSelector;
const host = '[data-testid="hover-card-workspace-host"]';
const branch = '[data-testid="hover-card-workspace-branch"]';
const path = '[data-testid="hover-card-workspace-cwd"]';
const header = `${card} > :has(> ${title})`;
const hostRow = `${card} > :has(> ${host})`;
const branchRow = `${card} > :has(> ${branch})`;
const pathRow = `${card} > :has(> ${path})`;
// DiffStat renders two text values after its icon and has no test ID here.
const diffRow = `${card} > :not([role], [data-mineral-card-detail]):has(> :first-child + :last-child > :nth-child(2):last-child):not(:has(> ${host}, > ${branch}, > ${path}))`;
const metadataRows = `:is(${hostRow}, ${branchRow}, ${diffRow})`;
const copyRows = `:is(${branchRow}, ${pathRow})`;
const detailRow = `${card} > [data-mineral-card-detail]`;
const actions = `${header} > [data-mineral-card-action]`;
const branchSection = `:is(${branchRow}, ${card}:not(:has(${branch})) > [data-mineral-card-detail="target"])`;

export const workspaceCardBaseStyles = `
  ${detailRow}, ${actions} { display: none; }
`;

export const workspaceCardStyles = `
  :root ${card}[role="menu"]:not([hidden]) {
    box-sizing: border-box;
    inline-size: min(328px, calc(100dvw - 24px)) !important;
    gap: 0 !important;
    padding: 18px 16px 16px !important;
    background-color: ${palette.background} !important;
    color: ${palette.foreground};
    border: 1px solid ${palette.border} !important;
    border-radius: 12px !important;
    box-shadow: 0 2px 5px rgb(44 40 38 / 8%), 0 8px 22px rgb(44 40 38 / 10%) !important;
  }

  ${header} {
    display: flex !important;
    flex-direction: row !important;
    justify-content: space-between;
    align-items: start;
    gap: 8px;
    margin-block-end: 14px;
    padding: 0 !important;
  }

  ${card} ${title} {
    color: ${palette.foreground} !important;
    min-inline-size: 0;
    font-size: 15px !important;
    font-weight: 500 !important;
    line-height: 20px;
    overflow-wrap: anywhere;
  }

  ${actions} {
    display: grid !important;
    place-items: center;
    flex: 0 0 26px;
    block-size: 24px;
    padding: 0 !important;
    border: 0;
    border-radius: 6px;
    background-color: transparent;
    color: ${palette.mutedForeground};
    cursor: pointer;
  }

  :is(${detailRow}, ${metadataRows}) {
    display: grid !important;
    grid-template-columns: 14px max-content minmax(0, 1fr);
    align-items: center !important;
    align-content: center;
    gap: 7px !important;
    min-block-size: 28px !important;
  }

  ${detailRow} {
    padding-inline: 0 !important;
    padding-block-start: var(--mineral-card-row-top, 0px) !important;
    font-size: 12px;
    color: ${detailColors.secondaryText};
  }

  ${detailRow} > [aria-hidden="true"] {
    display: grid;
    place-items: center;
    inline-size: 14px;
    block-size: 14px;
  }

  ${detailRow} svg {
    inline-size: 12px;
    block-size: 12px;
  }

  ${detailRow}[data-mineral-card-detail="created"] > [aria-hidden="true"]::before {
    content: "";
    box-sizing: border-box;
    inline-size: 12px;
    block-size: 12px;
    border: 1px solid currentColor;
    border-radius: 50%;
    background:
      linear-gradient(currentColor 0 0) left 4px top 2px / 1px 4px no-repeat,
      linear-gradient(currentColor 0 0) left 4px top 5px / 3px 1px no-repeat;
  }

  ${detailRow} > :last-child {
    color: ${palette.foreground};
    font-size: 13px;
    text-align: end;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  ${detailRow} > a {
    text-decoration: none;
  }

  ${detailRow} > a:hover {
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  ${detailRow} > a::after {
    content: "↗";
    margin-inline-start: 6px;
    color: ${palette.mutedForeground};
  }

  ${hostRow} { --mineral-card-label: "Host"; }
  ${branchRow} { --mineral-card-label: "Branch"; }
  ${diffRow} { --mineral-card-label: "Changes"; }
  ${hostRow}:lang(zh) { --mineral-card-label: "主机"; }
  ${branchRow}:lang(zh) { --mineral-card-label: "分支"; }
  ${diffRow}:lang(zh) { --mineral-card-label: "变更"; }

  ${metadataRows} {
    padding: var(--mineral-card-row-top, 3px) 0 3px !important;
  }

  ${metadataRows} > :first-child {
    grid-area: 1 / 1;
    inline-size: 14px;
  }

  ${metadataRows}::before {
    content: var(--mineral-card-label);
    grid-area: 1 / 2;
    color: ${detailColors.secondaryText};
    font-size: 12px;
  }

  ${metadataRows} > :last-child {
    grid-area: 1 / 3;
    min-inline-size: 0;
    justify-self: end;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: end;
  }

  ${card} :is(${host}, ${branch}) {
    color: ${palette.foreground} !important;
    font-size: 13px !important;
  }

  ${card} ${branch} {
    font-weight: 500 !important;
  }

  ${hostRow} ${host} {
    font-size: 12px !important;
    color: ${detailColors.secondaryText} !important;
  }

  ${diffRow} > :last-child {
    font-variant-numeric: tabular-nums;
  }

  ${branchSection} {
    position: relative;
    margin-block-start: 12px;
    --mineral-card-row-top: 17px;
  }

  ${branchSection}::after {
    position: absolute;
    content: "";
    inset: 0 -16px auto;
    border-block-start: 1px solid ${palette.border};
  }

  ${pathRow} {
    display: grid !important;
    grid-template-columns: 14px minmax(0, 1fr) auto;
    grid-template-rows: minmax(0, 1fr);
    align-items: center !important;
    gap: 8px !important;
    min-block-size: 24px !important;
    margin-block-start: 12px;
    padding: 0 0 0 9px !important;
    border: 1px solid ${palette.border};
    border-radius: 6px;
    background-color: ${palette.raised};
  }

  ${pathRow} > :first-child {
    grid-area: 1 / 1;
  }

  ${pathRow}::after {
    content: "Copy";
    grid-area: 1 / 3;
    display: grid;
    place-items: center;
    align-self: stretch;
    padding-inline: 10px;
    border-inline-start: 1px solid ${palette.border};
    color: ${palette.mutedForeground};
    font-size: 11px;
  }

  ${pathRow}:lang(zh)::after {
    content: "复制";
  }

  ${card} ${path} {
    grid-area: 1 / 2;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: ${palette.foreground} !important;
    font-family: ui-monospace, Menlo, monospace !important;
    font-size: 12px !important;
  }

  ${copyRows}:hover, ${actions}:hover {
    background-color: ${palette.sidebarHover} !important;
  }

  ${copyRows}:focus-visible, ${detailRow} > a:focus-visible, ${actions}:focus-visible {
    outline: 2px solid ${palette.ring};
    outline-offset: -2px;
  }
`;
