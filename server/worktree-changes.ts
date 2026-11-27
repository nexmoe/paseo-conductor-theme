import { execFile } from "node:child_process";
import { constants } from "node:fs";
import { open, realpath } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { promisify } from "node:util";
import { diffLines } from "diff";
import type { Recap } from "../shared/recap.ts";

const exec = promisify(execFile);
const MAX_PATHS = 200;
const MAX_FILE_BYTES = 256 * 1024;

type FileContent = string | null | undefined;
type Worktree = {
  root: string;
  head: string | null;
  files: Map<string, FileContent>;
};

async function git(cwd: string, args: string[], maxBuffer = 1024 * 1024) {
  const { stdout } = await exec("git", ["--no-optional-locks", "-c", "core.fsmonitor=false", ...args], {
    cwd,
    maxBuffer,
    timeout: 5000,
    encoding: "buffer",
  });
  return stdout;
}

const decode = (bytes: Buffer): FileContent => bytes.includes(0) ? undefined : bytes.toString("utf8");

async function worktreeFile(root: string, path: string): Promise<FileContent> {
  const file = resolve(root, path);
  try {
    // A symlink inside the workspace can point outside it.
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || await realpath(file) !== file) return undefined;
    const handle = await open(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      const stat = await handle.stat();
      if (!stat.isFile() || stat.size > MAX_FILE_BYTES) return undefined;
      const bytes = Buffer.alloc(stat.size + 1);
      const { bytesRead } = await handle.read(bytes);
      return bytesRead > stat.size ? undefined : decode(bytes.subarray(0, bytesRead));
    } finally {
      await handle.close();
    }
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ENOENT" ? null : undefined;
  }
}

export async function captureWorktree(cwd: string): Promise<Worktree | undefined> {
  try {
    const top = (await git(cwd, ["rev-parse", "--show-toplevel"])).toString("utf8").trimEnd();
    if (!isAbsolute(top)) return undefined;
    const root = await realpath(top);
    const [head, status] = await Promise.all([
      git(root, ["rev-parse", "--verify", "HEAD"]).then((sha) => sha.toString("utf8").trim(), () => null),
      git(root, ["status", "--porcelain=v1", "-z", "--no-renames", "--untracked-files=all", "--ignore-submodules=all"]),
    ]);
    const paths = status.toString("utf8").split("\0").filter(Boolean).map((line) => line.slice(3));
    if (paths.length > MAX_PATHS) return undefined;
    const files = new Map(await Promise.all(paths.map(async (path) => [path, await worktreeFile(root, path)] as const)));
    return { root, head, files };
  } catch {
    return undefined;
  }
}

// Clean files are represented by their HEAD blobs, so unrelated dirty files are
// compared against their actual content at turn start.
async function contentAt(state: Worktree, path: string): Promise<FileContent> {
  if (state.files.has(path)) return state.files.get(path);
  if (!state.head) return null;
  try {
    return decode(await git(state.root, ["cat-file", "blob", `${state.head}:${path}`], MAX_FILE_BYTES));
  } catch (error) {
    const code = (error as { code?: number }).code;
    return code === 128 ? null : undefined;
  }
}

export async function changedFiles(
  before: Worktree | undefined,
  after: Worktree | undefined,
  cwd: string,
): Promise<Recap["files"]> {
  if (!before || !after || before.root !== after.root) return [];
  const paths = new Set([...before.files.keys(), ...after.files.keys()]);
  if (before.head !== after.head) {
    // Include changes committed during the turn, even when the worktree is now clean.
    const args = before.head && after.head
      ? ["diff", "--no-renames", "--name-only", "-z", before.head, after.head, "--"]
      : ["ls-tree", "-r", "--name-only", "-z", (before.head ?? after.head)!];
    try {
      const committed = await git(after.root, args);
      for (const path of committed.toString("utf8").split("\0").filter(Boolean)) paths.add(path);
    } catch {
      return [];
    }
  }
  if (paths.size > MAX_PATHS) return [];

  const directory = await realpath(cwd).catch(() => cwd);
  const changes = await Promise.all(Array.from(paths, async (path) => {
    const [oldText, newText] = await Promise.all([contentAt(before, path), contentAt(after, path)]);
    if (oldText === undefined || newText === undefined || oldText === newText) return;
    const diff = diffLines(oldText ?? "", newText ?? "", { timeout: 50 });
    if (!diff) return;
    let added = 0;
    let removed = 0;
    for (const part of diff) {
      if (part.added) added += part.count;
      if (part.removed) removed += part.count;
    }
    return { path: relative(directory, resolve(after.root, path)), added, removed };
  }));
  return changes.filter((change) => change !== undefined);
}
