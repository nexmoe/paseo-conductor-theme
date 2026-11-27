import { detailColors, mineralPalette as palette } from "./palette";

const floatingMenu = '[data-menu-surface="true"]';
const item = '[data-menu-item="true"]:is([role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"])';
const compactMenu = `[aria-label="Bottom Sheet"]:has(${item})`;
const menuItem = `:root :is(${floatingMenu}, ${compactMenu}) ${item}`;
const enabledItem = `${menuItem}:not([data-menu-disabled="true"], [aria-disabled="true"], :disabled)`;
const workspaceItem = '[data-testid^="sidebar-workspace-menu-"]';
const workspaceMenu = `${floatingMenu}:has(${item}${workspaceItem})`;
const archive = `${menuItem}[data-testid^="sidebar-workspace-menu-archive-"]:not(:first-child)`;
const iconColor = "#8b837f";

export const menuStyles = `
  ${floatingMenu},
  :root ${floatingMenu}[data-cp-part="menu"][data-cp-surface] {
    box-sizing: border-box;
    padding: 0 !important;
    background-color: ${palette.background} !important;
    border: 1px solid ${palette.border} !important;
    border-radius: 8px !important;
    corner-shape: round !important;
    box-shadow: 0 1px 2px rgb(44 40 38 / 12%), 0 3px 6px rgb(44 40 38 / 11%) !important;
  }

  ${workspaceMenu} {
    min-inline-size: min(180px, calc(100vw - 24px));
    max-inline-size: calc(100vw - 24px);
  }

  ${menuItem} {
    min-block-size: var(--mineral-menu-row-height, 32px);
    margin-inline: 4px !important;
    padding: 4px 8px !important;
    gap: 8px !important;
    border-radius: 6px !important;
    corner-shape: round !important;
  }

  ${menuItem} > :nth-child(1 of :has(> [dir])) > [dir]:first-child {
    font-size: 14px !important;
    font-weight: 400 !important;
  }

  ${menuItem} svg.lucide-chevron-right,
  ${menuItem}${workspaceItem} > :first-child svg,
  ${menuItem}${workspaceItem} > :nth-child(n + 3) svg {
    color: ${iconColor} !important;
    stroke: currentColor !important;
  }

  ${menuItem}${workspaceItem} > :nth-child(n + 3) [dir] {
    color: ${detailColors.secondaryText} !important;
    font-size: 12px !important;
  }

  ${archive} {
    position: relative;
    margin-block-start: 8px !important;
  }

  ${archive}::before {
    content: "";
    position: absolute;
    inset-block-start: -5px;
    inset-inline: -4px;
    border-block-start: 1px solid ${palette.border};
    pointer-events: none;
  }

  ${enabledItem}:is(:focus-visible, :active) {
    background-color: ${palette.sidebarHover} !important;
  }

  ${enabledItem}:focus-visible {
    outline: 1px solid ${palette.ring} !important;
    outline-offset: -1px;
  }

  ${compactMenu} {
    --mineral-menu-row-height: 44px;
  }

  @media (hover: hover) {
    ${workspaceMenu} {
      inline-size: min(206px, calc(100vw - 24px)) !important;
    }

    ${enabledItem}:hover {
      background-color: #f3f3f3 !important;
    }
  }

  @media (pointer: coarse) {
    ${floatingMenu} {
      --mineral-menu-row-height: 44px;
    }
  }
`;
