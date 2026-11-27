import assert from "node:assert/strict";
import test from "node:test";
import { recapData } from "../shared/recap.ts";

const cwd = "/workspace";
const successfulCommand = {
  type: "tool_call",
  name: "shell",
  status: "completed",
  error: null,
  detail: { type: "shell", command: "npm run typecheck", cwd, exitCode: 0 },
};

test("user sees a recap when all commands succeed", () => {
  // Given a turn with a successful command and no file changes.
  // When the turn ends.
  const recap = recapData([successfulCommand], cwd);
  // Then the recap shows one command and no failures.
  assert.deepEqual(recap, { files: [], commands: 1, failed: [] });
});

test("user sees files changed by a shell command in the recap", () => {
  // Given a shell command that changed a file in the worktree.
  const files = [{ path: "src/app.ts", added: 2, removed: 1 }];
  // When the turn ends.
  const recap = recapData([successfulCommand], cwd, files);
  // Then the recap lists the file and its line counts.
  assert.deepEqual(recap, { files, commands: 1, failed: [] });
});
