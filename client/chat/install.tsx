import type { PluginTimelineData } from "@getpaseo/plugin";
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { copyText, useToast, type ToastApi } from "@getpaseo/plugin/client/ui";
import { useEffect } from "react";
import { Platform } from "react-native";
import { renderDiagram } from "../../shared/diagram";
import { recapSchema } from "../../shared/recap";
import { clearImageCache } from "./images";
import { agentEventData, imageData, turnMarkdown, imagesSchema, noticeData, noticeSchema, planSchema, stepsSchema, thoughtSchema, todoData, todoSchema, toolData, toolSchema } from "./model";
import { followAgent, isTurnTrigger, onShownAgent, onStaleSteps, onUnplacedStep, placeStep, resetMade, setReplyFolding, stepKey, type Phase } from "./steps";
import { currentLanguage, followLocale, t } from "./i18n";
import { bindPromptKeys, centerControlText, clampUserMessages, renderUserMarkdown, jumpToPrompt, openAgentIds, subagentPaneShown, readHostAppearance, restyleNative, selectionCopyMenu, setLanguage, followThemeColors, setRailProviders, setCompactHandler, stylePluginViews, watchDom } from "./web";
import { HtmlItem, ImagesItem, NoticeItem, PlanItem, RecapItem, StepsItem, ThoughtItem, TodoItem, ToolItem } from "./views";
import { htmlData, htmlSchema } from "./html";

const KIND = "mineral-chat";

// Toasts come from a hook: every composer hosts an invisible item that lends its toast to Command Center callbacks.
const toasts: ToastApi[] = [];
function ToastLender() {
  const hostToast = useToast();
  useEffect(() => {
    toasts.push(hostToast);
    return () => void toasts.splice(toasts.indexOf(hostToast), 1);
  }, [hostToast]);
  return null;
}
const toast = () => toasts.at(-1);

export function installChat(client: PluginClientContext) {
  const unfollowColors = followThemeColors();
  const unrestyle = restyleNative({ render: (source) => client.rpc(renderDiagram, { source }), on: () => true });
  const unstylePluginViews = stylePluginViews();
  const uncenter = centerControlText();
  const unmarkdown = renderUserMarkdown(() => true);
  const unclamp = clampUserMessages(() => true);
  const unselect = selectionCopyMenu(() => true);

  // The composer's model selector rail lists every provider, which Paseo only renders for new chats.
  const loadProviders = () =>
    client.paseo.providers
      .snapshot()
      .then(({ entries }) =>
        setRailProviders(
          entries
            .filter((e) => e.enabled !== false)
            .map((e) => ({
              id: e.provider,
              label: e.label ?? e.provider,
              status: e.status,
              iconSvg: e.iconSvg,
              models: (e.models ?? []).map((m) => ({
                label: m.label,
                thinking: (m.thinkingOptions ?? []).map((t) => ({ label: t.label, description: t.description, isDefault: t.id === m.defaultThinkingOptionId })),
              })),
            })),
        ),
      )
      .catch((error: unknown) => console.warn("[mineral-light] Provider list unavailable for the model selector", error));
  let unsubscribeProviders: (() => void) | undefined;
  if (Platform.OS === "web") {
    void loadProviders();
    unsubscribeProviders = client.paseo.providers.subscribe(() => void loadProviders());
  }

  // Round-trip through JSON so optional fields left undefined never reach the host as non-JSON.
  const one = (kind: string, data: object) => ({
    items: [{ type: "plugin" as const, kind: `${KIND}-${kind}`, version: 1, data: JSON.parse(JSON.stringify(data)) as PluginTimelineData }],
  });

  // Merged steps: the run's first step becomes one row, the rest leave the list; unknown steps render as before.
  // With Paseo's Collapse turns the replies before a turn's last join the run too, which leaves Paseo nothing to fold into its summary.
  // A provider subagent's pane can't be merged (no timeline to read), so while one shows every row stays as it would with merging off.
  // Read on DOM settle, not per transformed item.
  let subagentPane = false;
  const merging = () => !subagentPane;
  const foldReplies = () => setReplyFolding(merging() && readHostAppearance().chatDisplay === "collapseTurns");
  const detailed = () => readHostAppearance().chatDisplay === "full";
  const stepRow = (item: Parameters<typeof placeStep>[0], phase: Phase) => {
    if (!merging()) return undefined;
    const placed = placeStep(item, phase);
    if (!placed) return undefined;
    return placed.as === "none" ? { items: [] } : one("steps", { head: placed.key });
  };

  // A todo update on its own row. Paseo splits one update that completes a task and starts the next into two rows with the same list;
  // they are transformed one after the other in the same pass, so the second is left out. A later identical update (Paseo rewrites the row
  // in place) comes in another pass and still shows.
  let lastTodo: string | undefined;
  const ownTodo = (item: Parameters<typeof todoData>[0]) => {
    const key = stepKey(item);
    if (key === lastTodo) return { items: [] };
    if (lastTodo === undefined) queueMicrotask(() => (lastTodo = undefined));
    lastTodo = key;
    return one("todo", todoData(item));
  };

  const addTransformers = () => {
    const removers = [
      client.addTimelineTransformer({
        id: `${KIND}-tool`,
        query: { itemType: "tool_call" },
        transform: ({ item, phase }) => {
          // Paseo turns an agent's message into a prompt and folds a turn only under a native host, so those stay Paseo's.
          if (isTurnTrigger(item)) {
            const event = readHostAppearance().chatDisplay === "collapseTurns" && !merging() ? undefined : agentEventData(item, currentLanguage());
            return event ? one("tool", event) : undefined;
          }
          const page = htmlData(item);
          if (page) return one("html", page);
          // Like Paseo: the approval card shows a pending plan, so the call itself stays out of the chat until resolved.
          if (item.name === "ExitPlanMode" || (item.name === "plan_approval" && item.status === "running")) return { items: [] };
          if (item.detail.type === "plan") return one("plan", { text: item.detail.text, phase });
          const merged = stepRow(item, phase);
          if (merged) return merged;
          // Collapsed chat display: leave calls native so Paseo can group them ("Ran 4 commands"); a plugin row would split the group.
          return detailed() ? one("tool", toolData(item, currentLanguage())) : undefined;
        },
      }),
      client.addTimelineTransformer({
        id: `${KIND}-reasoning`,
        query: { itemType: "reasoning" },
        // Paseo 0.14 groups reasoning with the calls around it too, unless Always expand reasoning is on.
        transform: ({ item, phase }) => stepRow(item, phase) ?? (detailed() || readHostAppearance().autoExpandReasoning ? one("thought", { text: item.text, phase }) : undefined),
      }),
      client.addTimelineTransformer({
        id: `${KIND}-images`,
        query: { itemType: "assistant_message" },
        transform: ({ item, phase }) => {
          const merged = stepRow(item, phase);
          if (merged) return merged;
          const data = imageData(item.text, currentLanguage());
          return data ? one("images", data) : undefined;
        },
      }),
      // Todo updates fold into the merged row around them (what changed comes from the followed timeline); otherwise each is one row.
      client.addTimelineTransformer({
        id: `${KIND}-todo`,
        query: { itemType: "todo" },
        transform: ({ item, phase }) => {
          if (merging() && placeStep(item, phase)?.as === "none") return { items: [] };
          return ownTodo(item);
        },
      }),
      client.addTimelineTransformer({ id: `${KIND}-error`, query: { itemType: "error" }, transform: ({ item }) => one("notice", noticeData(item, currentLanguage())) }),
      client.addTimelineTransformer({ id: `${KIND}-compaction`, query: { itemType: "compaction" }, transform: ({ item }) => one("notice", noticeData(item, currentLanguage())) }),
    ];
    return () => removers.forEach((r) => void r());
  };
  foldReplies();
  let removeTransformers = addTransformers();
  const inputs = () => [merging(), readHostAppearance().chatDisplay, readHostAppearance().autoExpandReasoning, currentLanguage()].join("|");
  let transformedWith = inputs();
  const retransform = (force = false) => {
    if (!force && inputs() === transformedWith) return;
    transformedWith = inputs();
    foldReplies();
    removeTransformers();
    resetMade();
    removeTransformers = addTransformers();
  };
  // A step transformed before its run was known renders wrong until Paseo transforms again; batch those.
  let staleTimer: ReturnType<typeof setTimeout> | undefined;
  onStaleSteps(() => {
    staleTimer ??= setTimeout(() => {
      staleTimer = undefined;
      retransform(true);
    }, 50);
  });
  const followed = new Map<string, () => void>();
  const shown: string[] = [];
  let stopped = false;
  const follow = () => {
    if (stopped) return;
    const open = new Set([...openAgentIds(), ...shown]);
    for (const [id, stop] of followed) if (!open.has(id)) (stop(), followed.delete(id));
    for (const id of open) if (!followed.has(id)) followed.set(id, followAgent(client.paseo, id));
  };
  onShownAgent((id) => {
    if (shown[0] === id) return;
    shown.splice(0, shown.length, id, ...shown.filter((a) => a !== id).slice(0, 2));
    follow();
  });
  // A step from a tab opened since the last DOM settle: start following now, after Paseo's render, rather than up to 250ms later.
  let followQueued = false;
  onUnplacedStep(() => {
    if (followQueued) return;
    followQueued = true;
    queueMicrotask(() => {
      followQueued = false;
      follow();
    });
  });
  const unwatchHost = watchDom(
    {
      settled: () => {
        subagentPane = subagentPaneShown();
        retransform();
        follow();
      },
    },
    () => {},
  );
  client.addTimelineRenderer({ kind: `${KIND}-tool`, version: 1, schema: toolSchema, Component: ToolItem });
  client.addTimelineRenderer({ kind: `${KIND}-plan`, version: 1, schema: planSchema, Component: PlanItem });
  client.addTimelineRenderer({ kind: `${KIND}-thought`, version: 1, schema: thoughtSchema, Component: ThoughtItem });
  client.addTimelineRenderer({ kind: `${KIND}-todo`, version: 1, schema: todoSchema, Component: TodoItem });
  client.addTimelineRenderer({ kind: `${KIND}-notice`, version: 1, schema: noticeSchema, Component: NoticeItem });
  client.addTimelineRenderer({ kind: `${KIND}-images`, version: 1, schema: imagesSchema, Component: ImagesItem });
  client.addTimelineRenderer({ kind: `${KIND}-steps`, version: 1, schema: stepsSchema, Component: StepsItem });
  client.addTimelineRenderer({ kind: `${KIND}-recap`, version: 1, schema: recapSchema, Component: RecapItem });
  client.addTimelineRenderer({ kind: `${KIND}-html`, version: 1, schema: htmlSchema, Component: HtmlItem });

  const unbindPromptKeys = bindPromptKeys();
  // Command Center titles follow Paseo's language, so they are registered again when it changes.
  let removeCommands: Array<() => void> = [];
  const addCommands = () => {
    removeCommands.forEach((r) => void r());
    removeCommands = [
      ...(Platform.OS === "web" ? [["previous-prompt", t("command.previousPrompt"), -1], ["next-prompt", t("command.nextPrompt"), 1]] as const : []).map(([id, title, direction]) =>
        client.addCommandCenterItem({ id, title, icon: direction < 0 ? "ArrowUpToLine" : "ArrowDownToLine", keywords: ["jump", "message"], context: "agent", onSelect: () => jumpToPrompt(direction) }),
      ),
      client.addCommandCenterItem({
        id: "copy-turn",
        title: t("command.copyTurn"),
        icon: "ClipboardCopy",
        keywords: ["markdown", "handoff", "pr"],
        context: "agent",
        async onSelect({ paseo, agent }) {
          try {
            const page = await paseo.agents.ref(agent.id).timeline.refetch({ direction: "tail", limit: 500, projection: "projected" });
            const markdown = turnMarkdown(page.entries.map((e) => e.item), agent.cwd, currentLanguage());
            if (!markdown) return void toast()?.show(t("toast.noTurn"));
            await copyText(markdown);
            toast()?.show(t("toast.copiedTurn"), { variant: "success" });
          } catch (error) {
            console.warn("[mineral-light] Copy last turn failed", error);
            toast()?.error(t("toast.copyTurnFailed"));
          }
        },
      }),
    ];
  };
  addCommands();
  const unsetCompact = setCompactHandler((agentId) => client.paseo.agents.ref(agentId).send("/compact"));
  const unfollowLocale = followLocale(client.i18n, () => {
    setLanguage(currentLanguage());
    retransform();
    addCommands();
  });
  setLanguage(currentLanguage());
  client.addComposerItem({ id: "chat-toast", Component: ToastLender });
  return () => {
    stopped = true;
    unsubscribeProviders?.();
    clearImageCache();
    unsetCompact();
    unfollowLocale();
    removeCommands.forEach((remove) => void remove());
    unbindPromptKeys();
    unwatchHost();
    clearTimeout(staleTimer);
    onStaleSteps(() => {});
    onUnplacedStep(() => {});
    onShownAgent(() => {});
    followed.forEach((stop) => stop());
    removeTransformers();
    uncenter();
    unclamp();
    unmarkdown();
    unselect();
    unrestyle();
    unfollowColors();
    unstylePluginViews();
    setLanguage("");
  };
}
