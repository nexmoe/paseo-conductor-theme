import type { PluginServerContext } from "@getpaseo/plugin/server";
import { renderDiagram } from "./shared/diagram";
import { openHtml, storedPage } from "./shared/html";
import { readImage } from "./shared/image";
import { recapData } from "./shared/recap";
import { renderDiagramSvg } from "./server/diagram";
import { baseProvider, closeLocalServer, openHtmlPage, readStoredPage, startHtmlTool, withHtmlTool } from "./server/html";
import { readImageFile } from "./server/image";
import { latestTurn } from "./server/turn";
import { captureWorktree, changedFiles } from "./server/worktree-changes";

export default function contribute(server: PluginServerContext) {
  server.handle(readImage, readImageFile);
  server.handle(renderDiagram, renderDiagramSvg);
  server.handle(openHtml, openHtmlPage);
  server.handle(storedPage, readStoredPage);

  const htmlTool = () => startHtmlTool().catch((error: unknown) => {
    console.error("[mineral-light] html_render unavailable", error);
    return undefined;
  });
  // Restore the local endpoint for running agents as soon as the plugin loads.
  void htmlTool();
  server.addHook("agent.create.before", async ({ request }, { paseo }) => {
    if (request.config.internal) return;
    const tool = await htmlTool();
    if (!tool) return;
    const providers = await paseo.config.get().then(({ config }) => config.providers, () => undefined);
    return { ...request, config: withHtmlTool(request.config, tool, baseProvider(request.config.provider, providers)) };
  });

  const snapshots = new Map<string, {
    turnId: string | null;
    cwd: string;
    workspaceId: string | null;
    shared: boolean;
    snapshot: ReturnType<typeof captureWorktree>;
  }>();
  server.addHook("agent.turn.before", async ({ agent, turnId }) => {
    const { id, cwd, workspaceId } = agent;
    let shared = false;
    for (const [otherId, other] of snapshots) {
      if (otherId !== id && (other.cwd === cwd || (workspaceId !== null && other.workspaceId === workspaceId))) {
        other.shared = true;
        shared = true;
      }
    }
    // A shared checkout cannot identify which agent made an indirect edit.
    const snapshot = shared ? Promise.resolve(undefined) : captureWorktree(cwd);
    snapshots.set(id, { turnId, cwd, workspaceId, shared, snapshot });
  });
  server.addHook("agent.close.after", async ({ agent }) => {
    snapshots.delete(agent.id);
  });
  server.addHook("agent.turn.after", async (event, { paseo }) => {
    const agent = paseo.agents.ref(event.agent.id);
    const pending = snapshots.get(event.agent.id);
    const turn = pending?.turnId === event.turnId ? pending : undefined;
    const before = turn && !turn.shared ? turn.snapshot : undefined;
    if (turn) snapshots.delete(event.agent.id);
    const [timeline, start, end] = await Promise.all([
      latestTurn(agent.timeline, event.turnId),
      before,
      before ? captureWorktree(event.agent.cwd) : undefined,
    ]);
    if (!timeline.length) return;
    const data = recapData(timeline, event.agent.cwd, await changedFiles(start, end, event.agent.cwd));
    if (!data?.files.length) return;
    const lastReply = timeline.findLast((item) => item.type === "assistant_message" && item.messageId);
    const lastPrompt = timeline.findLast((item) => item.type === "user_message" && item.messageId);
    const afterMessageId = lastReply?.type === "assistant_message"
      ? lastReply.messageId
      : lastPrompt?.type === "user_message" ? lastPrompt.messageId : undefined;
    await agent.timeline.append({
      type: "plugin",
      id: `recap-${Date.now()}`,
      kind: "mineral-chat-recap",
      version: 1,
      data: { ...data, ...(afterMessageId ? { afterMessageId } : {}) },
    });
  });
  return closeLocalServer;
}
