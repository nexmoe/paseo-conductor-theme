import { homedir } from "node:os";
import { join } from "node:path";

const pluginCache = () => join(process.env.PASEO_HOME || join(homedir(), ".paseo"), "plugin-cache");
export const cacheDir = () => join(pluginCache(), "paseo-mineral-light");
export const legacyCacheDir = () => join(pluginCache(), "paseo-chat-polish");
