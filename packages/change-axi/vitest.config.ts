import { defineConfig } from "vitest/config";

const NULL_DEVICE = process.platform === "win32" ? "NUL" : "/dev/null";

// Tests spawn many git/tasks-axi processes; parallel files can exceed the 5s default.
export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    testTimeout: 30000,
    hookTimeout: 30000,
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
