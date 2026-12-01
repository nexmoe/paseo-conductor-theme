import type { PluginClientContext } from "@getpaseo/plugin/client";
import { installChat } from "./client/chat/install";
import { mineralPalette } from "./client/palette";
import { installWorkspaceStyles } from "./client/web";

export default function contribute(client: PluginClientContext) {
  const removeTheme = client.addTheme({
    id: "mineral-light",
    name: "Conductor Theme",
    appearance: "light",
    colors: mineralPalette,
  });
  const removeChat = installChat(client);
  const removeStyles = installWorkspaceStyles(client);

  return () => {
    removeStyles();
    removeChat();
    return removeTheme();
  };
}
