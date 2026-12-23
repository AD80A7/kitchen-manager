import handler from "vinext/server/fetch-handler";
import { withHyperdrive } from "./lib/db";

export * from "vinext/server/fetch-handler";

type VinextFetch = Parameters<typeof handler.fetch>;

const worker = {
  ...handler,
  fetch(request: Request, env: { HYPERDRIVE?: { connectionString: string } }, ctx: VinextFetch[2]) {
    const connectionString = env.HYPERDRIVE?.connectionString;
    if (!connectionString) {
      return new Response("Database binding is unavailable.", { status: 503 });
    }
    return withHyperdrive(connectionString, () => handler.fetch(request, env, ctx));
  },
};

export default worker;
