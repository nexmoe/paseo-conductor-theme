import assert from "node:assert/strict";
import test from "node:test";
import { bindWorkspaceFileOpener, canOpenWorkspaceFile, openWorkspaceFile } from "../client/open-file.ts";
import { partitionRecapFiles, recapData } from "../shared/recap.ts";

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

test("recap keeps up to three files inline without a more chip", () => {
  const files = [
    { path: "a.svg", added: 2, removed: 1 },
    { path: "b.svg", added: 2, removed: 1 },
    { path: "c.svg", added: 2, removed: 1 },
  ];
  assert.deepEqual(partitionRecapFiles(files), {
    visible: files,
    hidden: [],
    hiddenAdded: 0,
    hiddenRemoved: 0,
  });
});

test("recap folds more than three files into two visible chips plus a summed more chip", () => {
  const files = Array.from({ length: 10 }, (_, i) => ({
    path: `icons/item-${i}.svg`,
    added: 2,
    removed: 1,
  }));
  const result = partitionRecapFiles(files);
  assert.equal(result.visible.length, 2);
  assert.equal(result.hidden.length, 8);
  assert.equal(result.hiddenAdded, 16);
  assert.equal(result.hiddenRemoved, 8);
});

test("openWorkspaceFile normalizes paths and opens paseo/file via workspaceLayout", () => {
  const opened = [];
  const unbind = bindWorkspaceFileOpener({
    workspaceLayout(workspaceId) {
      return {
        open(target) {
          opened.push({ workspaceId, target });
        },
      };
    },
  });
  try {
    assert.equal(canOpenWorkspaceFile("ws-1"), true);
    assert.equal(canOpenWorkspaceFile(""), false);
    assert.equal(openWorkspaceFile("ws-1", " ./src\\app.ts "), true);
    assert.deepEqual(opened, [
      {
        workspaceId: "ws-1",
        target: { panelId: "paseo/file", params: { path: "src/app.ts" } },
      },
    ]);
    assert.equal(openWorkspaceFile("ws-1", "   "), false);
  } finally {
    unbind();
  }
  assert.equal(canOpenWorkspaceFile("ws-1"), false);
  assert.equal(openWorkspaceFile("ws-1", "src/app.ts"), false);
});

test("openWorkspaceFile degrades cleanly without workspaceLayout or when open throws", () => {
  const unbindLegacy = bindWorkspaceFileOpener({});
  try {
    assert.equal(canOpenWorkspaceFile("ws-1"), false);
    assert.equal(openWorkspaceFile("ws-1", "src/app.ts"), false);
  } finally {
    unbindLegacy();
  }

  const originalWarn = console.warn;
  console.warn = () => {};
  const unbindFailing = bindWorkspaceFileOpener({
    workspaceLayout() {
      return {
        open() {
          throw new Error("workspace unavailable");
        },
      };
    },
  });
  try {
    assert.equal(openWorkspaceFile("ws-1", "src/app.ts"), false);
  } finally {
    unbindFailing();
    console.warn = originalWarn;
  }
});
