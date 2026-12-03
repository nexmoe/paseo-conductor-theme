import type { PluginClientContext } from "@getpaseo/plugin/client";
import * as ReactNative from "react-native";
import { darkPalette, mineralPalette } from "./palette";

type Appearance = "light" | "dark";

export function installSystemTheme(client: PluginClientContext) {
  const media = ReactNative.Platform.OS === "web" && typeof window !== "undefined"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : undefined;
  const nativeAppearance = media ? undefined : ReactNative.Appearance;
  const startsDark = media ? media.matches : nativeAppearance?.getColorScheme() === "dark";
  let desired: Appearance = startsDark ? "dark" : "light";
  let applied = desired;
  let removed = false;
  let pending: Promise<void> | undefined;

  const register = (appearance: Appearance) => client.addTheme({
    id: "conductor-auto",
    name: "Conductor Auto",
    appearance,
    colors: appearance === "dark" ? darkPalette : mineralPalette,
  });
  let remove = register(applied);

  const replace = () => {
    if (removed) return;
    remove = register(desired);
    applied = desired;
  };
  const update = (appearance: string | null | undefined) => {
    if (appearance !== "light" && appearance !== "dark") return;
    desired = appearance;
    if (removed || pending || desired === applied) return;

    // Swap in one turn when Paseo removes the theme synchronously. The stable
    // ID keeps the user's selection while its palette changes.
    const cleanup = remove();
    if (!cleanup) {
      replace();
      return;
    }
    pending = cleanup.then(replace).catch((error: unknown) => {
      console.warn("[conductor-theme] Could not follow system appearance", error);
    }).finally(() => { pending = undefined; });
  };

  const onMediaChange = () => update(media?.matches ? "dark" : "light");
  media?.addEventListener("change", onMediaChange);
  const nativeSubscription = nativeAppearance?.addChangeListener(({ colorScheme }) => update(colorScheme));

  return async () => {
    removed = true;
    media?.removeEventListener("change", onMediaChange);
    nativeSubscription?.remove();
    if (pending) await pending;
    await remove();
  };
}
