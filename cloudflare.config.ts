import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersResponseStoreSelfContainedConfig } from "@vinext/cloudflare/cache/config";

// Local builds can use a placeholder. The deploy script requires a Hyperdrive configuration ID.
const hyperdriveId = process.env.HYPERDRIVE_ID ?? "00000000000000000000000000000000";
const localConnectionString = process.env.HYPERDRIVE_LOCAL_URL;

const cache = await createWorkersResponseStoreSelfContainedConfig({
  worker: "kitchen-manager",
  bucket: "kitchen-manager-response-store-cache-bodies",
});

export default defineConfig({
  worker: defineWorker({
    ...cache,
    name: "kitchen-manager",
    entrypoint: "./src/worker.ts",
    compatibilityDate: "2026-12-23",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ...cache.env,
      ASSETS: bindings.assets(),
      HYPERDRIVE: bindings.hyperdrive({
        id: hyperdriveId,
        dev: { connectionString: localConnectionString },
      }),
    },
  }),
});
