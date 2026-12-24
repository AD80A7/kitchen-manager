import { bindings, defineConfig, defineWorker } from "cf/config";

// Local builds can use a placeholder. The deploy script requires a Hyperdrive configuration ID.
const hyperdriveId = process.env.HYPERDRIVE_ID ?? "c21f4fae2788498daadc660e6c5c8df1";
const localConnectionString = process.env.HYPERDRIVE_LOCAL_URL;

export default defineConfig({
  worker: defineWorker({
    name: "kitchen-manager",
    workersDev: true,
    previewUrls: false,
    entrypoint: "./src/worker.ts",
    compatibilityDate: "2026-12-24",
    observability: {
      enabled: true,
      logs: { enabled: true },
    },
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
