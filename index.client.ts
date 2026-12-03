import type { PluginClientContext } from "@getpaseo/plugin/client";
import { installChat } from "./client/chat/install";
import { darkPalette, mineralPalette } from "./client/palette";
import { installSystemTheme } from "./client/system-theme";
import { installWorkspaceStyles } from "./client/web";

export default function contribute(client: PluginClientContext) {
  const removeLight = client.addTheme({
    id: "mineral-light",
    name: "Conductor Theme",
    appearance: "light",
    colors: mineralPalette,
  });
  const removeDark = client.addTheme({
    id: "conductor-dark",
    name: "Conductor Dark",
    appearance: "dark",
    colors: darkPalette,
  });
  const removeAuto = installSystemTheme(client);
  const removeChat = installChat(client);
  const removeStyles = installWorkspaceStyles(client);

  return () => {
    removeStyles();
    removeChat();
    removeDark();
    removeLight();
    return removeAuto();
  };
}
