import type { PluginClientContext } from "@getpaseo/plugin/client";
import { mineralPalette } from "./client/palette";
import { installWorkspaceStyles } from "./client/web";

export default function contribute(client: PluginClientContext) {
  const removeTheme = client.addTheme({
    id: "mineral-light",
    name: "Mineral Light",
    appearance: "light",
    colors: mineralPalette,
  });
  const removeStyles = installWorkspaceStyles();

  return () => {
    removeStyles();
    return removeTheme();
  };
}
