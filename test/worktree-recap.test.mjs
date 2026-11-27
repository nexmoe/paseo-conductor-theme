import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { captureWorktree, changedFiles } from "../server/worktree-changes.ts";

async function checkout(t) {
  const cwd = await mkdtemp(join(tmpdir(), "mineral-recap-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", ["-c", "user.name=Recap", "-c", "user.email=recap@example.test", "-c", "commit.gpgsign=false", ...args], { cwd });
  git("init", "--quiet");
  await writeFile(join(cwd, "main.txt"), "original\n");
  await writeFile(join(cwd, "deleted.txt"), "removed\n");
  git("add", ".");
  git("commit", "-qm", "Initial");
  return { cwd, git };
}

test("user sees only the text edits made during a turn", async (t) => {
  // Given earlier staged and unstaged changes in a real Git checkout.
  const { cwd, git } = await checkout(t);
  await writeFile(join(cwd, "main.txt"), "original\nprevious turn\n");
  await writeFile(join(cwd, "already staged.txt"), "earlier work\n");
  git("add", "already staged.txt");
  const before = await captureWorktree(cwd);

  // When this turn edits an existing file, deletes a file and creates a new one.
  await writeFile(join(cwd, "main.txt"), "original\nprevious turn\nnew line\n");
  await rm(join(cwd, "deleted.txt"));
  await writeFile(join(cwd, "new file.txt"), "first\nsecond\n");
  await writeFile(join(cwd, "binary.dat"), Buffer.from([0, 12, 34]));
  const after = await captureWorktree(cwd);

  // Then the recap excludes the earlier edits and reports exactly this turn's line changes.
  assert.deepEqual((await changedFiles(before, after, cwd)).sort((a, b) => a.path.localeCompare(b.path)), [
    { path: "deleted.txt", added: 0, removed: 1 },
    { path: "main.txt", added: 1, removed: 0 },
    { path: "new file.txt", added: 2, removed: 0 },
  ]);
  assert.equal(git("diff", "--cached", "--name-only").toString(), "already staged.txt\n");
});

test("user sees edits committed before the turn ends", async (t) => {
  // Given a clean checkout at turn start.
  const { cwd, git } = await checkout(t);
  const before = await captureWorktree(cwd);

  // When the turn changes one line and commits it.
  await writeFile(join(cwd, "main.txt"), "replacement\n");
  git("commit", "-qam", "Turn change");
  const after = await captureWorktree(cwd);

  // Then the recap reports the replacement even though Git status is clean.
  assert.deepEqual(await changedFiles(before, after, cwd), [{ path: "main.txt", added: 1, removed: 1 }]);
});

test("user can still get a command recap outside a Git checkout", async (t) => {
  // Given an empty folder outside a Git checkout.
  const cwd = await mkdtemp(join(tmpdir(), "mineral-no-git-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));

  // When a turn starts and ends there.
  const before = await captureWorktree(cwd);
  const after = await captureWorktree(cwd);

  // Then there are no inferred edits and the command recap can be generated.
  assert.deepEqual(await changedFiles(before, after, cwd), []);
});
