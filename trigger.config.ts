import { defineConfig } from "@trigger.dev/sdk"

export default defineConfig({
  project: "proj_wgmfphuawmahenulswvb",
  runtime: "node-24",
  dirs: ["./src/server/jobs"],
  maxDuration: 300,
  retries: {
    enabledInDev: false,
    default: {
      maxAttempts: 3,
      minTimeoutInMs: 1000,
      maxTimeoutInMs: 10000,
      factor: 2,
      randomize: true,
    },
  },
  build: {
    conditions: ["react-server"],
    external: ["pg", "imapflow"],
  },
})
