import { bindings, defineConfig, defineWorker } from "cf/config";

// Local builds can use a placeholder. The deploy script requires a Hyperdrive configuration ID.
const hyperdriveId = process.env.HYPERDRIVE_ID ?? "00000000000000000000000000000000";
const localConnectionString = process.env.HYPERDRIVE_LOCAL_URL;

export default defineConfig({
  worker: defineWorker({
    name: "kitchen-manager-test",
    workersDev: true,
    previewUrls: false,
    entrypoint: "./src/worker.ts",
    compatibilityDate: "2026-12-23",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      HYPERDRIVE: bindings.hyperdrive({
        id: hyperdriveId,
        dev: { connectionString: localConnectionString },
      }),
    },
  }),
});
