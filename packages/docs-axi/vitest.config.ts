import { defineConfig } from "vitest/config";

const NULL_DEVICE = process.platform === "win32" ? "NUL" : "/dev/null";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    env: {
      GIT_CONFIG_GLOBAL: NULL_DEVICE,
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_AUTHOR_NAME: "test",
      GIT_AUTHOR_EMAIL: "test@example.com",
      GIT_COMMITTER_NAME: "test",
      GIT_COMMITTER_EMAIL: "test@example.com",
    },
  },
});
