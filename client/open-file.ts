import type { PluginClientContext } from "@getpaseo/plugin/client";

type WorkspaceLayoutApi = {
  open(
    target: { panelId: string; params?: Record<string, unknown> },
    options?: { intent?: "reveal" | "background" | "new"; placement?: { type: "focused" | "explorer" } },
  ): unknown;
};

type ClientWithLayout = PluginClientContext & {
  workspaceLayout?: (workspaceId: string) => WorkspaceLayoutApi;
};

let boundClient: ClientWithLayout | undefined;

export function bindWorkspaceFileOpener(client: PluginClientContext): () => void {
  const next = client as ClientWithLayout;
  boundClient = next;
  return () => {
    if (boundClient === next) boundClient = undefined;
  };
}

export function canOpenWorkspaceFile(workspaceId?: string | null): boolean {
  return Boolean(workspaceId && typeof boundClient?.workspaceLayout === "function");
}

export function openWorkspaceFile(workspaceId: string | null | undefined, filePath: string): boolean {
  if (!workspaceId || typeof boundClient?.workspaceLayout !== "function") return false;
  const normalized = filePath.trim().replace(/\\/g, "/").replace(/^(?:\.\/)+/, "");
  if (!normalized) return false;
  try {
    boundClient.workspaceLayout(workspaceId).open({
      panelId: "paseo/file",
      params: { path: normalized },
    });
    return true;
  } catch (error) {
    console.warn("[conductor-theme] Could not open file", normalized, error);
    return false;
  }
}
